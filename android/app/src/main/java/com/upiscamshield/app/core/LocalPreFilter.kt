package com.upiscamshield.app.core

/**
 * On-device privacy pre-filter and conservative PII masking.
 * Ensures casual personal chats are never sent to the backend API, and
 * OTPs/PINs/account numbers are masked locally before any network call.
 */
object LocalPreFilter {
    private val URL_REGEX = Regex("""(?:https?://|www\.)\S+""", RegexOption.IGNORE_CASE)
    private val PHONE_REGEX = Regex("""(?:\+91[\s-]?|0)?[6-9]\d{9}\b""")
    private val UPI_REGEX = Regex("""\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b""")
    private val ACCOUNT_REGEX = Regex("""\b(?:\d[ -]?){12,19}\b""")
    private val OTP_CODE_REGEX = Regex(
        """(\b(?:otp|pin|mpin|cvv|code|password)\b[^0-9\n]{0,20})(\d{4,8})\b""",
        RegexOption.IGNORE_CASE
    )

    private val PAYMENT_OR_SCAM_CUES = Regex(
        """(?i)(?:upi|kyc|otp|pin|bank|account|khata|खाता|खाते|collect|refund|cashback|lottery|prize|reward|blocked|suspend|disconnect|electricity|bijli|बिजली|वीज|fastag|challan|चालान|helpline|customer\s*care|part[- ]?time|task|₹|rs\.?|inr|pay\s*now|approve|कलेक्ट|लॉटरी|इनाम|बक्षीस|केवायसी)"""
    )

    fun shouldScanMessage(text: String): Boolean {
        val trimmed = text.trim()
        if (trimmed.length < 15) return false
        return URL_REGEX.containsMatchIn(trimmed) ||
            UPI_REGEX.containsMatchIn(trimmed) ||
            PAYMENT_OR_SCAM_CUES.containsMatchIn(trimmed) ||
            (PHONE_REGEX.containsMatchIn(trimmed) && trimmed.length >= 25)
    }

    fun maskSensitiveData(text: String): String {
        var masked = text
        masked = UPI_REGEX.replace(masked, "[MASKED_UPI_ID]")
        masked = PHONE_REGEX.replace(masked, "[MASKED_PHONE]")
        masked = ACCOUNT_REGEX.replace(masked, "[MASKED_ACCOUNT]")
        masked = OTP_CODE_REGEX.replace(masked) { match ->
            "${match.groupValues[1]}[MASKED_CODE]"
        }
        return masked
    }
}
