import { readFile } from "node:fs/promises";
import path from "node:path";
import { articleBoxesFor } from "../../../src/lib/article-boxes.js";
import { clippingViewHtml } from "../../../src/lib/clipping-view.js";
import { clippingAssetUrl, safeContentPath, serveContentFile } from "../../../src/lib/content.js";
import { addDriveLinksToNewspaperText, loadDriveArticles } from "../../../src/lib/drive.js";

export const runtime = "nodejs";

async function serveClippingImage(parts, filename) {
  const local = await serveContentFile(["newspapers", ...parts]);
  if (local) return local;
  return new Response(null, {
    status: 302,
    headers: { Location: clippingAssetUrl(path.basename(filename)) },
  });
}

export async function GET(request, context) {
  const parts = (await context.params).path || [];
  if (!parts.length || parts.some((part) => part.includes(".."))) {
    return new Response("Not found", { status: 404 });
  }

  const filename = parts[parts.length - 1] || "";
  if (parts[0] === "clippings" && parts.length === 2 && /\.jpe?g$/i.test(filename)) {
    const raw = new URL(request.url).searchParams.get("raw") === "1";
    if (raw) return serveClippingImage(parts, filename);

    const safeName = path.basename(filename);
    const drive = await loadDriveArticles();
    let boxes = null;
    try {
      boxes = await articleBoxesFor(safeName);
    } catch {
      boxes = null;
    }
    const html = clippingViewHtml({
      filename: safeName,
      imageUrl: `/newspapers/clippings/${encodeURIComponent(safeName)}?raw=1&v=highlight`,
      boxes,
      driveUrl: drive.byName[safeName] || null,
    });
    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  if (/\.md$/i.test(filename)) {
    const filePath = safeContentPath(["newspapers", ...parts]);
    if (!filePath) return new Response("Not found", { status: 404 });
    let text;
    try {
      text = await readFile(/* turbopackIgnore: true */ filePath, "utf8");
    } catch {
      return new Response("Not found", { status: 404 });
    }
    const drive = await loadDriveArticles();
    return new Response(addDriveLinksToNewspaperText(text, drive.byName), {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    });
  }

  const served = await serveContentFile(["newspapers", ...parts]);
  return served ?? new Response("Not found", { status: 404 });
}
