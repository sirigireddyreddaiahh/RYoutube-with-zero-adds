package com.personal.tubeshield

import android.app.PictureInPictureParams
import android.app.AlertDialog
import android.content.ClipData
import android.content.ClipboardManager
import org.mozilla.geckoview.GeckoSession.PromptDelegate
import android.content.Intent
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.util.Log
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.core.view.*
import org.mozilla.geckoview.*

class MainActivity : ComponentActivity() {
    private val session = GeckoSession(GeckoSessionSettings.Builder()
        .suspendMediaWhenInactive(false).usePrivateMode(false).allowJavascript(true).build())
    private var back = false
    private var fullscreen = false
    private var playing = false
    private var ready = false
    private val service get() = Intent(this, MediaPlaybackService::class.java)

    private fun videoUrl(intent: Intent): String? {
        val link = when(intent.action) {
            Intent.ACTION_VIEW -> intent.dataString
            Intent.ACTION_SEND -> Regex("https://[^\\s]+").find(intent.getStringExtra(Intent.EXTRA_TEXT).orEmpty())?.value
            else -> null
        } ?: return null
        val uri = runCatching { java.net.URI(link) }.getOrNull() ?: return null
        return link.takeIf { uri.scheme == "https" && uri.userInfo == null &&
            uri.host in setOf("youtube.com","m.youtube.com","www.youtube.com","youtu.be") && uri.port == -1 }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        val view = findViewById<GeckoView>(R.id.geckoview)
        val viewport = findViewById<android.view.View>(R.id.viewport)
        ViewCompat.setOnApplyWindowInsetsListener(viewport) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        session.navigationDelegate = object : GeckoSession.NavigationDelegate {
            override fun onCanGoBack(s: GeckoSession, canGoBack: Boolean) { back = canGoBack }
            override fun onLoadRequest(s: GeckoSession, request: GeckoSession.NavigationDelegate.LoadRequest): GeckoResult<AllowOrDeny> {
                val u = Uri.parse(request.uri)
                val h = u.host.orEmpty().lowercase()
                if (u.scheme in setOf("intent", "vnd.youtube", "market") || h == "play.google.com")
                    return GeckoResult.fromValue(AllowOrDeny.DENY)
                return GeckoResult.fromValue(if (u.scheme == "https" &&
                    (h == "youtube.com" || h.endsWith(".youtube.com") || h == "youtu.be" ||
                     h == "accounts.google.com" || h == "consent.google.com"))
                    AllowOrDeny.ALLOW else AllowOrDeny.DENY)
            }
        }
        session.contentDelegate = object : GeckoSession.ContentDelegate {
            override fun onFullScreen(s: GeckoSession, full: Boolean) {
                fullscreen = full
                val bars = WindowCompat.getInsetsController(window, view)
                bars.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                requestedOrientation = if (full) ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                    else ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
                if (full) bars.hide(WindowInsetsCompat.Type.systemBars())
                else bars.show(WindowInsetsCompat.Type.systemBars())
                ViewCompat.requestApplyInsets(viewport)
            }
        }
        session.mediaDelegate = object : GeckoSession.MediaDelegate {}
        session.promptDelegate = object : PromptDelegate {
            override fun onButtonPrompt(s: GeckoSession, p: PromptDelegate.ButtonPrompt): GeckoResult<PromptDelegate.PromptResponse> {
                val result = GeckoResult<PromptDelegate.PromptResponse>()
                AlertDialog.Builder(this@MainActivity).setTitle("TubeShield").setMessage(p.message)
                    .setPositiveButton(android.R.string.ok) { _, _ ->
                        result.complete(p.confirm(PromptDelegate.ButtonPrompt.Type.POSITIVE)) }
                    .setNegativeButton(android.R.string.cancel) { _, _ ->
                        result.complete(p.confirm(PromptDelegate.ButtonPrompt.Type.NEGATIVE)) }
                    .setOnCancelListener { result.complete(p.dismiss()) }.show()
                return result
            }
            override fun onSharePrompt(s: GeckoSession, p: PromptDelegate.SharePrompt): GeckoResult<PromptDelegate.PromptResponse> {
                val result = GeckoResult<PromptDelegate.PromptResponse>()
                val text = listOfNotNull(p.text, p.uri).distinct().joinToString("\n")
                AlertDialog.Builder(this@MainActivity).setTitle("Share").setMessage(text)
                    .setPositiveButton("Copy") { _, _ ->
                        getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Share", text))
                        result.complete(p.confirm(PromptDelegate.SharePrompt.Result.SUCCESS)) }
                    .setNegativeButton(android.R.string.cancel) { _, _ -> result.complete(p.dismiss()) }
                    .setOnCancelListener { result.complete(p.dismiss()) }.show()
                return result
            }
        }
        session.mediaSessionDelegate = object : MediaSession.Delegate {
            override fun onPlay(s: GeckoSession, m: MediaSession) {
                playing = true
                runCatching { startForegroundService(service) }.onFailure { Log.w("TubeShield","Audio service unavailable", it) }
            }
            override fun onPause(s: GeckoSession, m: MediaSession) = stopAudio()
            override fun onStop(s: GeckoSession, m: MediaSession) = stopAudio()
            override fun onDeactivated(s: GeckoSession, m: MediaSession) = stopAudio()
        }
        onBackPressedDispatcher.addCallback(this) {
            when {
                fullscreen -> session.exitFullScreen()
                back -> session.goBack()
                else -> finish()
            }
        }
        val app = application as TubeShieldApp
        session.open(app.runtime)
        view.setSession(session)
        view.requestFocus()
        app.shield.accept({
            Log.i("TubeShield","Extension ready")
            app.blocker.accept({
                Log.i("TubeShield","uBlock ready")
                load()
            }, { error ->
                Log.e("TubeShield","uBlock failed",error)
                Toast.makeText(this,"Ad filter failed. Reopen TubeShield to retry.",Toast.LENGTH_LONG).show()
            })
        }, { error ->
            Log.e("TubeShield","Extension failed",error)
            Toast.makeText(this,"Filtering unavailable",Toast.LENGTH_LONG).show()
        })
    }
    private fun load() {
        if (isDestroyed || isFinishing) return
        ready = true
        session.loadUri(videoUrl(intent) ?: "https://m.youtube.com/")
    }
    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (ready) videoUrl(intent)?.let { session.loadUri(it) }
    }
    override fun onUserLeaveHint() {
        super.onUserLeaveHint()
        if (playing && packageManager.hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE))
            runCatching { enterPictureInPictureMode(PictureInPictureParams.Builder().build()) }
    }
    private fun stopAudio() {
        playing = false
        stopService(service)
    }
    override fun onDestroy() {
        session.close()
        stopAudio()
        super.onDestroy()
    }
}
