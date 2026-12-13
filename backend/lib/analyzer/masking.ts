/**
 * Best-effort conservative masking before sending text to any external LLM API.
 * Runs AFTER deterministic rule extraction so rule checks keep structural signals.
 * Note: Regex masking is a safeguard, not a guarantee of removing all PII.
 */
export function maskSensitiveData(text: string): string {
  let masked = text;

  // 1. Mask UPI IDs (e.g., username@okaxis, 9876543210@ybl)
  masked = masked.replace(
    /\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b/g,
    "[MASKED_UPI_ID]"
  );

  // 2. Mask 12-19 digit card/account numbers (with optional spaces or hyphens)
  masked = masked.replace(
    /\b(?:\d[ -]?){12,19}\b/g,
    "[MASKED_ACCOUNT]"
  );

  // 3. Mask Indian 10-digit mobile numbers (+91 / 0 prefix optional)
  masked = masked.replace(
    /(?:\+91[\s-]?|0)?[6-9]\d{9}\b/g,
    "[MASKED_PHONE]"
  );

  // 4. Mask 4-8 digit codes when near OTP/PIN/CVV/code context
  masked = masked.replace(
    /(\b(?:otp|pin|mpin|cvv|code|password|passcode)\b[^0-9\n]{0,20})(\d{4,8})\b/gi,
    "$1[MASKED_CODE]"
  );
  masked = masked.replace(
    /\b(\d{4,8})([^0-9\n]{0,20}\b(?:is your otp|otp|pin|mpin|cvv|verification code)\b)/gi,
    "[MASKED_CODE]$2"
  );

  return masked;
}
