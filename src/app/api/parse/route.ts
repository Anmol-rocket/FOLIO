import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { MAX_UPLOAD_BYTES, processResume } from "@/lib/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function errorResponse(err: AppError) {
  return NextResponse.json({ error: { code: err.code, message: err.message } }, { status: err.status });
}

/**
 * POST /api/parse  (multipart/form-data, field "file")
 * → 200 { profile, meta }  |  4xx/5xx { error: { code, message } }
 */
export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    if (!contentType.includes("multipart/form-data")) {
      throw new AppError("NO_FILE", "Send the resume as multipart/form-data in a field named “file”.", 400);
    }
    const declared = Number(req.headers.get("content-length") ?? 0);
    if (declared > MAX_UPLOAD_BYTES + 64 * 1024) {
      throw new AppError("TOO_LARGE", `The file is larger than ${Math.round(MAX_UPLOAD_BYTES / 1048576)} MB.`, 413);
    }

    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") throw new AppError("NO_FILE", "No file was uploaded.", 400);

    const looksPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name) || file.type === "";
    if (!looksPdf) {
      throw new AppError("INVALID_TYPE", `“${file.name}” isn't a PDF. Please upload your resume as a .pdf file.`, 415);
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const result = await processResume(bytes, file.name || "resume.pdf");
    return NextResponse.json(result, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    if (err instanceof AppError) return errorResponse(err);
    console.error("[folio] parse failed", err);
    return errorResponse(new AppError("PARSE_FAILED", "Something went wrong while reading your resume.", 500));
  }
}

export function GET() {
  return NextResponse.json(
    { error: { code: "METHOD", message: "Use POST with multipart/form-data (field: file)." } },
    { status: 405, headers: { allow: "POST" } },
  );
}
