import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { getPersistentUploadDirs } from "@/lib/uploads";

const ALLOWED_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per image

async function writeToFirstWritableDir(
  dirs: string[],
  fileName: string,
  buffer: Buffer
) {
  let lastError: unknown = null;
  for (const dir of dirs) {
    try {
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, fileName), buffer);
      return;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("No writable upload directory available.");
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const rawFiles = [
      ...formData.getAll("files"),
      ...formData.getAll("file"),
    ].filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (rawFiles.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one image file to upload." },
        { status: 400 }
      );
    }

    const uploadDirs = getPersistentUploadDirs();
    const uploadedUrls: string[] = [];

    for (const file of rawFiles) {
      const extFromMime = ALLOWED_EXTENSIONS[file.type.toLowerCase()];
      const extFromName = path
        .extname(file.name)
        .replace(".", "")
        .toLowerCase();
      const ext =
        extFromMime ||
        (["jpg", "jpeg", "png", "webp", "avif", "gif"].includes(extFromName)
          ? extFromName === "jpeg"
            ? "jpg"
            : extFromName
          : "");

      if (!ext) {
        return NextResponse.json(
          {
            error: `Unsupported file type for "${file.name}". Please upload JPG, PNG, WEBP, AVIF, or GIF images.`,
          },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `"${file.name}" exceeds the 10 MB size limit.` },
          { status: 400 }
        );
      }

      const baseName = path
        .basename(file.name, path.extname(file.name))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "property";

      const fileName = `${Date.now()}-${randomBytes(4).toString("hex")}-${baseName}.${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeToFirstWritableDir(uploadDirs, fileName, buffer);

      uploadedUrls.push(`/api/uploads/properties/${fileName}`);
    }

    return NextResponse.json({ urls: uploadedUrls }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload images." },
      { status: 500 }
    );
  }
}
