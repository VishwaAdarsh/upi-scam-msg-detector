import { NextRequest, NextResponse } from "next/server";
import { analyzeMessageHybrid } from "@/lib/analyzer/engine";
import { sanitizeMessageInput } from "@/lib/analyzer/validation";
import {
  formatWhatsAppReply,
  inferReplyLanguage,
} from "@/lib/analyzer/whatsapp";

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Meta WhatsApp Business Cloud API webhook verification.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN;

  if (mode === "subscribe" && expectedToken && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/**
 * Handles forwarded WhatsApp messages from:
 * 1. Twilio WhatsApp Sandbox (application/x-www-form-urlencoded -> returns TwiML XML)
 * 2. Meta WhatsApp Business Cloud API (application/json -> sends reply if configured & returns JSON)
 */
export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";

  // 1. Twilio WhatsApp form-encoded webhook
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    const rawBody = String(formData.get("Body") || "");
    const { language, cleanedText } = inferReplyLanguage(rawBody);
    const sanitized = sanitizeMessageInput(cleanedText);

    if (!sanitized) {
      const helpMsg =
        "Forward any suspicious SMS or WhatsApp message here to check it. Prefix with hi: or mr: for Hindi/Marathi.";
      return new NextResponse(
        `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(helpMsg)}</Message></Response>`,
        { status: 200, headers: { "Content-Type": "text/xml; charset=utf-8" } }
      );
    }

    const analysis = await analyzeMessageHybrid(sanitized.slice(0, 5000), language);
    const replyText = formatWhatsAppReply(analysis);
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(replyText)}</Message></Response>`,
      { status: 200, headers: { "Content-Type": "text/xml; charset=utf-8" } }
    );
  }

  // 2. Meta WhatsApp Cloud API JSON webhook (or direct JSON test)
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  let incomingText = "";
  let senderPhone = "";

  const entry = Array.isArray(body.entry) ? (body.entry[0] as Record<string, unknown>) : null;
  const changes = entry && Array.isArray(entry.changes) ? (entry.changes[0] as Record<string, unknown>) : null;
  const value = changes?.value as Record<string, unknown> | undefined;
  const messages = value && Array.isArray(value.messages) ? (value.messages[0] as Record<string, unknown>) : null;
  if (messages) {
    senderPhone = typeof messages.from === "string" ? messages.from : "";
    const textObj = messages.text as Record<string, unknown> | undefined;
    incomingText = typeof textObj?.body === "string" ? textObj.body : "";
  } else if (typeof body.message === "string") {
    incomingText = body.message;
  }

  const { language, cleanedText } = inferReplyLanguage(incomingText);
  const sanitized = sanitizeMessageInput(cleanedText);
  if (!sanitized) {
    return NextResponse.json({ status: "ignored", reason: "No text body" }, { status: 200 });
  }

  const analysis = await analyzeMessageHybrid(sanitized.slice(0, 5000), language);
  const replyText = formatWhatsAppReply(analysis);

  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (accessToken && phoneNumberId && senderPhone) {
    try {
      await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: senderPhone,
          type: "text",
          text: { body: replyText },
        }),
      });
    } catch {
      // Do not fail webhook acknowledgement on outbound reply error
    }
  }

  return NextResponse.json(
    {
      status: "processed",
      replyText,
      analysis,
    },
    { status: 200 }
  );
}
