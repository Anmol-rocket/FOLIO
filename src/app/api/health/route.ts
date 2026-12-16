import { NextResponse } from "next/server";
import { getLlmConfig } from "@/lib/llm";
import { MAX_UPLOAD_BYTES } from "@/lib/pipeline";

export const dynamic = "force-dynamic";

/** GET /api/health → service status + which parsing engine is active (never exposes keys). */
export function GET() {
  const llm = getLlmConfig();
  return NextResponse.json({
    ok: true,
    engine: llm ? "ai" : "rules",
    provider: llm ? llm.provider : null,
    maxUploadMb: Math.round(MAX_UPLOAD_BYTES / 1048576),
  });
}
