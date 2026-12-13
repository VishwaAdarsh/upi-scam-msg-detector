package com.upiscamshield.app.data

import android.content.Context

class AppPrefs(context: Context) {
    private val prefs = context.getSharedPreferences("upi_scam_shield_prefs", Context.MODE_PRIVATE)

    var autoScanEnabled: Boolean
        get() = prefs.getBoolean(KEY_AUTO_SCAN, true)
        set(value) = prefs.edit().putBoolean(KEY_AUTO_SCAN, value).apply()

    var language: String
        get() = prefs.getString(KEY_LANGUAGE, "en") ?: "en"
        set(value) = prefs.edit().putString(KEY_LANGUAGE, value).apply()

    var backendUrl: String
        get() = prefs.getString(KEY_BACKEND_URL, DEFAULT_BACKEND_URL) ?: DEFAULT_BACKEND_URL
        set(value) = prefs.edit().putString(KEY_BACKEND_URL, value.trim().trimEnd('/')).apply()

    var lastAlertJson: String?
        get() = prefs.getString(KEY_LAST_ALERT_JSON, null)
        set(value) = prefs.edit().putString(KEY_LAST_ALERT_JSON, value).apply()

    companion object {
        const val DEFAULT_BACKEND_URL = "http://10.0.2.2:4001"
        private const val KEY_AUTO_SCAN = "auto_scan_enabled"
        private const val KEY_LANGUAGE = "output_language"
        private const val KEY_BACKEND_URL = "backend_url"
        private const val KEY_LAST_ALERT_JSON = "last_alert_json"
    }
}
