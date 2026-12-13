import { NextRequest, NextResponse } from "next/server";
import { analyzeMessageHybrid } from "@/lib/analyzer/engine";
import { checkRateLimit } from "@/lib/analyzer/rateLimit";
import { normalizeOutputLanguage } from "@/lib/analyzer/schema";
import { validateAnalyzeRequest } from "@/lib/analyzer/validation";

function getCorsHeaders() {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(),
  });
}

export async function POST(request: NextRequest) {
  const corsHeaders = getCorsHeaders();

  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp = forwarded ? forwarded.split(",")[0].trim() : "local";
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: corsHeaders }
    );
  }

  const validation = validateAnalyzeRequest(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: validation.status, headers: corsHeaders }
    );
  }

  const record = body as Record<string, unknown>;
  const language = normalizeOutputLanguage(record.language);

  try {
    const result = await analyzeMessageHybrid(validation.message, language);
    return NextResponse.json(result, { status: 200, headers: corsHeaders });
  } catch {
    // Never log raw user messages or expose internal stack traces
    return NextResponse.json(
      { error: "Unable to complete analysis at this time. Please try again." },
      { status: 500, headers: corsHeaders }
    );
  }
}
