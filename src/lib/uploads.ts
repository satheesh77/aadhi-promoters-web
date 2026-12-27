import path from "path";

export const UPLOAD_MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

export function getPersistentUploadDirs(): string[] {
  const dirs: string[] = [];
  const dbUrl = process.env.DATABASE_URL?.trim() || "";
  if (dbUrl.startsWith("file:")) {
    const rawPath = dbUrl.slice(5).split("?")[0];
    if (rawPath && rawPath !== ":memory:" && path.isAbsolute(rawPath)) {
      dirs.push(path.join(path.dirname(rawPath), "aadhi-uploads", "properties"));
    }
  }
  dirs.push(path.join(process.cwd(), "public", "uploads", "properties"));
  return dirs;
}

export function getPrimaryUploadDir(): string {
  return getPersistentUploadDirs()[0];
}
