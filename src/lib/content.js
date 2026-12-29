import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

const CONTENT_ROOT = path.resolve(process.cwd(), "content");

const TYPES = {
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".html": "text/html; charset=utf-8",
};

export function safeContentPath(parts) {
  const resolved = path.resolve(CONTENT_ROOT, ...parts);
  const root = CONTENT_ROOT.endsWith(path.sep) ? CONTENT_ROOT : CONTENT_ROOT + path.sep;
  if (resolved !== CONTENT_ROOT && !resolved.startsWith(root)) return null;
  return resolved;
}

export async function serveContentFile(parts, { downloadName } = {}) {
  const filePath = safeContentPath(parts);
  if (!filePath) return new Response("Not found", { status: 404 });
  const ext = path.extname(filePath).toLowerCase();
  if (!TYPES[ext]) return new Response("Not found", { status: 404 });
  try {
    const info = await stat(/* turbopackIgnore: true */ filePath);
    if (!info.isFile()) return new Response("Not found", { status: 404 });
  } catch {
    return null;
  }
  const stream = createReadStream(/* turbopackIgnore: true */ filePath);
  const headers = {
    "content-type": TYPES[ext],
    "cache-control": ext === ".jpg" || ext === ".jpeg" ? "public, max-age=86400" : "public, max-age=300",
  };
  if (downloadName) {
    headers["content-disposition"] = `attachment; filename="${downloadName}"`;
  }
  return new Response(stream, { headers });
}

export function clippingAssetUrl(filename) {
  return `/__cursor/assets/newspapers/clippings/${encodeURIComponent(filename)}`;
}
