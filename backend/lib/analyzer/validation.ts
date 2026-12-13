export const MAX_MESSAGE_LENGTH = 5000;

export type ValidationResult =
  | { ok: true; message: string }
  | { ok: false; error: string; status: 400 };

/**
 * Strips non-printable control characters (preserving tabs/newlines) and trims whitespace.
 */
export function sanitizeMessageInput(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export function validateAnalyzeRequest(body: unknown): ValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      ok: false,
      error: "Invalid request payload. Expected a JSON object.",
      status: 400,
    };
  }

  const record = body as Record<string, unknown>;
  if (typeof record.message !== "string") {
    return {
      ok: false,
      error: "The 'message' field is required and must be a string.",
      status: 400,
    };
  }

  const sanitized = sanitizeMessageInput(record.message);
  if (sanitized.length === 0) {
    return {
      ok: false,
      error: "Message cannot be empty.",
      status: 400,
    };
  }

  if (sanitized.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
      status: 400,
    };
  }

  return { ok: true, message: sanitized };
}
