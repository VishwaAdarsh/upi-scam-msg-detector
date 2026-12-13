package com.upiscamshield.app.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import com.upiscamshield.app.MainActivity
import com.upiscamshield.app.network.AnalysisResult

object ScamAlertNotifier {
    private const val CHANNEL_ID = "upi_scam_alerts"
    private const val ALERT_NOTIFICATION_ID = 1930

    fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channel = NotificationChannel(
                CHANNEL_ID,
                "UPI Scam Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "High-priority warnings for suspicious incoming payment messages"
                enableVibration(true)
            }
            manager.createNotificationChannel(channel)
        }
    }

    fun showScamAlert(context: Context, result: AnalysisResult) {
        ensureChannel(context)
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        val title = when (result.language) {
            "hi" -> if (result.verdict == "scam") "⚠️ संभावित UPI स्कैम चेतावनी" else "⚠️ संदिग्ध भुगतान संदेश"
            "mr" -> if (result.verdict == "scam") "⚠️ संभाव्य UPI स्कॅम इशारा" else "⚠️ संशयास्पद पेमेंट संदेश"
            else -> if (result.verdict == "scam") "⚠️ Likely UPI Scam Detected" else "⚠️ Suspicious Payment Message"
        }

        val topReason = result.redFlags.firstOrNull()
            ?: result.explanation.firstOrNull()
            ?: when (result.language) {
                "hi" -> "लिंक पर क्लिक न करें और UPI PIN साझा न करें।"
                "mr" -> "लिंकवर क्लिक करू नका आणि UPI PIN शेअर करू नका."
                else -> "Do not click links or enter your UPI PIN."
            }

        val tapIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(MainActivity.EXTRA_OPEN_ALERT, true)
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            0,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle(title)
            .setContentText(topReason)
            .setStyle(NotificationCompat.BigTextStyle().bigText(topReason))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        manager.notify(ALERT_NOTIFICATION_ID, notification)
    }
}
