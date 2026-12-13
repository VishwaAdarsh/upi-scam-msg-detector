package com.upiscamshield.app.service

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.upiscamshield.app.core.LocalPreFilter
import com.upiscamshield.app.data.AppPrefs
import com.upiscamshield.app.network.AnalyzerApiClient
import java.security.MessageDigest
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors

class ScamNotificationListenerService : NotificationListenerService() {
    private val executor = Executors.newSingleThreadExecutor()
    private val recentHashes = ConcurrentHashMap<String, Long>()

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        if (sbn == null) return
        if (sbn.packageName == packageName) return
        if (sbn.packageName !in MONITORED_PACKAGES) return

        val notification = sbn.notification ?: return
        if ((notification.flags and Notification.FLAG_GROUP_SUMMARY) != 0) return

        val prefs = AppPrefs(applicationContext)
        if (!prefs.autoScanEnabled) return

        val extras = notification.extras ?: return
        val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
        val body = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()
            ?: extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()

        val combined = "$title\n$body".trim()
        if (!LocalPreFilter.shouldScanMessage(combined)) return

        val digest = sha256("${sbn.packageName}:$combined")
        val now = System.currentTimeMillis()
        val prev = recentHashes[digest]
        if (prev != null && now - prev < DEDUP_WINDOW_MS) return
        recentHashes[digest] = now

        val masked = LocalPreFilter.maskSensitiveData(combined)
        val backendUrl = prefs.backendUrl
        val language = prefs.language

        executor.execute {
            val result = AnalyzerApiClient.analyze(backendUrl, masked, language)
            result.onSuccess { analysis ->
                if (analysis.verdict == "scam" || analysis.verdict == "suspicious") {
                    prefs.lastAlertJson = analysis.rawJson
                    ScamAlertNotifier.showScamAlert(applicationContext, analysis)
                }
            }
        }
    }

    override fun onDestroy() {
        executor.shutdownNow()
        super.onDestroy()
    }

    private fun sha256(input: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    companion object {
        private const val DEDUP_WINDOW_MS = 30_000L
        private val MONITORED_PACKAGES = setOf(
            "com.google.android.apps.messaging",
            "com.android.mms",
            "com.samsung.android.messaging",
            "com.oneplus.mms",
            "com.whatsapp",
            "com.whatsapp.w4b"
        )
    }
}
