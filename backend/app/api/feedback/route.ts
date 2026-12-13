import { NextRequest, NextResponse } from "next/server";
import { normalizeOutputLanguage } from "@/lib/analyzer/schema";

function getCorsHeaders() {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders() });
}

/**
 * Accepts minimal, non-identifying feedback metadata only.
 * Never accepts or retains raw message text.
 */
export async function POST(request: NextRequest) {
  const corsHeaders = getCorsHeaders();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: corsHeaders }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Expected a JSON object." },
      { status: 400, headers: corsHeaders }
    );
  }

  const record = body as Record<string, unknown>;
  if (typeof record.helpful !== "boolean") {
    return NextResponse.json(
      { error: "Field 'helpful' must be a boolean." },
      { status: 400, headers: corsHeaders }
    );
  }

  // Validate language & metadata without retaining any message text
  const language = normalizeOutputLanguage(record.language);

  return NextResponse.json(
    {
      received: true,
      language,
      helpful: record.helpful,
    },
    { status: 200, headers: corsHeaders }
  );
}
