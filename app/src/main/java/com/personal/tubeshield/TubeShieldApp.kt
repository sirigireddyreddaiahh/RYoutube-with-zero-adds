package com.personal.tubeshield

import android.app.Application
import org.mozilla.geckoview.*

class TubeShieldApp : Application() {
    val runtime by lazy {
        GeckoRuntime.create(this, GeckoRuntimeSettings.Builder()
            .preferredColorScheme(GeckoRuntimeSettings.COLOR_SCHEME_DARK).build())
    }
    val shield by lazy {
        runtime.webExtensionController.ensureBuiltIn(
            "resource://android/assets/yt_shield/", "ytshield@personal.local"
        )
    }
    val blocker by lazy {
        runtime.webExtensionController.ensureBuiltIn(
            "resource://android/assets/ublock/", "uBlock0@raymondhill.net"
        )
    }
}
