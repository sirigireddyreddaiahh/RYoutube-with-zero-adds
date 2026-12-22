package com.personal.tubeshield

import android.app.*
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build

class MediaPlaybackService : Service() {
    override fun onBind(intent: Intent) = null
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel("audio", "Background Playback", NotificationManager.IMPORTANCE_LOW))
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE)
        val note = Notification.Builder(this, "audio").setSmallIcon(R.drawable.shield)
            .setContentTitle("TubeShield").setContentText("Playing media · Tap to return")
            .setContentIntent(open).setOngoing(true).build()
        if (Build.VERSION.SDK_INT >= 29)
            startForeground(1, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        else startForeground(1, note)
        return START_NOT_STICKY
    }
}
