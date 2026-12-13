import { NextRequest, NextResponse } from "next/server";
import {
  disconnectPhoneGuard,
  requestPhoneOtp,
  verifyPhoneOtp,
  type OutputLanguage,
} from "../../../lib/analyzer/phoneGuard";

function getCorsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Methods": "POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "local";
}

function parseLanguage(value: unknown): OutputLanguage {
  if (value === "hi" || value === "mr") {
    return value;
  }
  return "en";
}

async function sendTwilioOtpSms(
  toE164: string,
  otpCode: string,
  expiresInSeconds: number
): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    return false;
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(
    accountSid
  )}/Messages.json`;

  const body = new URLSearchParams({
    To: toE164,
    From: fromNumber,
    Body: `UPI Scam Shield verification code: ${otpCode}. Valid for ${Math.floor(
      expiresInSeconds / 60
    )} minutes. Never share this code with anyone.`,
  });

  const authHeader = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  return response.ok;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders() });
}

export async function POST(req: NextRequest) {
  const headers = getCorsHeaders();

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers }
    );
  }

  const action = typeof body.action === "string" ? body.action : "";

  if (action === "request_otp") {
    if (body.consent !== true) {
      return NextResponse.json(
        { error: "Explicit user consent is required before connecting a phone number." },
        { status: 400, headers }
      );
    }

    const phone = typeof body.phone === "string" ? body.phone : "";
    const language = parseLanguage(body.language);
    const clientIp = getClientIp(req);

    const result = requestPhoneOtp(phone, language, clientIp);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status, headers }
      );
    }

    const hasTwilio = Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_FROM_NUMBER
    );

    if (hasTwilio) {
      // Re-normalize digits-only E.164 strictly for SMS dispatch; never log plaintext phone.
      const digits = phone.replace(/[^\d]/g, "");
      const tenDigits = digits.length > 10 ? digits.slice(-10) : digits;
      const e164 = `+91${tenDigits}`;
      const sent = await sendTwilioOtpSms(
        e164,
        result.otpCode,
        result.expiresInSeconds
      );

      if (!sent) {
        return NextResponse.json(
          { error: "Unable to dispatch OTP SMS right now. Please try again later." },
          { status: 502, headers }
        );
      }

      return NextResponse.json(
        {
          status: "otp_sent",
          maskedPhone: result.maskedPhone,
          expiresInSeconds: result.expiresInSeconds,
          deliveryMode: "sms",
        },
        { status: 200, headers }
      );
    }

    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "SMS OTP provider is not configured on this server." },
        { status: 503, headers }
      );
    }

    return NextResponse.json(
      {
        status: "otp_sent",
        maskedPhone: result.maskedPhone,
        expiresInSeconds: result.expiresInSeconds,
        deliveryMode: "dev_local_preview",
        devPreviewOtp: result.otpCode,
      },
      { status: 200, headers }
    );
  }

  if (action === "verify_otp") {
    const phone = typeof body.phone === "string" ? body.phone : "";
    const otp = typeof body.otp === "string" ? body.otp : "";

    const result = verifyPhoneOtp(phone, otp);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status, headers }
      );
    }

    return NextResponse.json(
      {
        status: "connected",
        maskedPhone: result.maskedPhone,
        guardToken: result.guardToken,
        language: result.language,
        whatsappBotNumber: process.env.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER || null,
      },
      { status: 200, headers }
    );
  }

  return NextResponse.json(
    { error: "Unsupported action. Use 'request_otp' or 'verify_otp'." },
    { status: 400, headers }
  );
}

export async function DELETE(req: NextRequest) {
  const headers = getCorsHeaders();

  let guardToken = "";
  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    guardToken = authHeader.slice(7).trim();
  }

  if (!guardToken) {
    try {
      const body = (await req.json()) as Record<string, unknown>;
      if (typeof body.guardToken === "string") {
        guardToken = body.guardToken.trim();
      }
    } catch {
      // Ignore empty/non-JSON DELETE body
    }
  }

  if (!guardToken) {
    return NextResponse.json(
      { error: "Guard token is required to disconnect." },
      { status: 400, headers }
    );
  }

  const disconnected = disconnectPhoneGuard(guardToken);
  if (!disconnected) {
    return NextResponse.json(
      { error: "Invalid or expired guard token." },
      { status: 401, headers }
    );
  }

  return NextResponse.json(
    { status: "disconnected" },
    { status: 200, headers }
  );
}
