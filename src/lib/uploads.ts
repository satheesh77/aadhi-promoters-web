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
    if (rawPath && rawPath !== ":memory:") {
      const resolvedPath = path.isAbsolute(rawPath)
        ? rawPath
        : path.resolve(process.cwd(), rawPath);
      dirs.push(path.join(path.dirname(resolvedPath), "aadhi-uploads", "properties"));
    }
  }
  dirs.push(path.join(process.cwd(), "public", "uploads", "properties"));
  return Array.from(new Set(dirs));
}

export function getPrimaryUploadDir(): string {
  return getPersistentUploadDirs()[0];
}
