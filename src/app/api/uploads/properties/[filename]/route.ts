import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getPersistentUploadDirs, UPLOAD_MIME_BY_EXT } from "@/lib/uploads";

const SAFE_FILENAME_RE = /^[a-z0-9._-]+$/i;

interface RouteContext {
  params: Promise<{ filename: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { filename } = await context.params;
  if (!filename || !SAFE_FILENAME_RE.test(filename) || filename.includes("..")) {
    return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
  }

  const ext = path.extname(filename).replace(".", "").toLowerCase();
  const contentType = UPLOAD_MIME_BY_EXT[ext] || "application/octet-stream";

  for (const dir of getPersistentUploadDirs()) {
    try {
      const data = await readFile(path.join(dir, filename));
      return new NextResponse(data, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      // Try next upload directory
    }
  }

  return NextResponse.json({ error: "Image not found." }, { status: 404 });
}
