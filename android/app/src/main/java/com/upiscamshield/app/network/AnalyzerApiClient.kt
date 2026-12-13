package com.upiscamshield.app.network

import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

data class AnalysisResult(
    val status: String,
    val verdict: String,
    val risk: String,
    val categories: List<String>,
    val matchedRules: List<String>,
    val redFlags: List<String>,
    val explanation: List<String>,
    val nextSteps: List<String>,
    val language: String,
    val disclaimer: String,
    val analysisSource: String,
    val rawJson: String
)

object AnalyzerApiClient {
    fun analyze(
        baseUrl: String,
        maskedMessage: String,
        language: String
    ): Result<AnalysisResult> {
        return try {
            val endpoint = URL("${baseUrl.trimEnd('/')}/api/analyze")
            val conn = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 5000
                readTimeout = 12000
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            }

            val payload = JSONObject().apply {
                put("message", maskedMessage)
                put("language", language)
            }

            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                writer.write(payload.toString())
            }

            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val responseText = BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use {
                it.readText()
            }

            if (code !in 200..299) {
                val errMsg = runCatching { JSONObject(responseText).optString("error") }
                    .getOrNull()
                    ?.takeIf { it.isNotBlank() }
                    ?: "Server returned HTTP $code"
                return Result.failure(IllegalStateException(errMsg))
            }

            Result.success(parseAnalysisJson(responseText))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun parseAnalysisJson(jsonString: String): AnalysisResult {
        val obj = JSONObject(jsonString)
        return AnalysisResult(
            status = obj.optString("status", "rules_only"),
            verdict = obj.optString("verdict", "unsure"),
            risk = obj.optString("risk", "low"),
            categories = obj.optJSONArray("categories").toStringList(),
            matchedRules = obj.optJSONArray("matchedRules").toStringList(),
            redFlags = obj.optJSONArray("redFlags").toStringList(),
            explanation = obj.optJSONArray("explanation").toStringList(),
            nextSteps = obj.optJSONArray("nextSteps").toStringList(),
            language = obj.optString("language", "en"),
            disclaimer = obj.optString(
                "disclaimer",
                "UPI Scam Shield provides awareness guidance, not a guarantee."
            ),
            analysisSource = obj.optString("analysisSource", "rules"),
            rawJson = jsonString
        )
    }

    private fun JSONArray?.toStringList(): List<String> {
        if (this == null) return emptyList()
        return buildList {
            for (i in 0 until length()) {
                val item = optString(i)
                if (item.isNotBlank()) add(item)
            }
        }
    }
}
