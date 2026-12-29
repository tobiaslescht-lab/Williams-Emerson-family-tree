import { readFile } from "node:fs/promises";
import path from "node:path";
import { clippingAssetUrl, safeContentPath, serveContentFile } from "../../../src/lib/content.js";
import { addDriveLinksToNewspaperText, loadDriveArticles } from "../../../src/lib/drive.js";

export const runtime = "nodejs";

export async function GET(_request, context) {
  const parts = (await context.params).path || [];
  if (!parts.length || parts.some((part) => part.includes(".."))) {
    return new Response("Not found", { status: 404 });
  }

  const filename = parts[parts.length - 1] || "";
  if (parts[0] === "clippings" && parts.length === 2 && /\.jpe?g$/i.test(filename)) {
    const local = await serveContentFile(["newspapers", ...parts]);
    if (local) return local;
    return new Response(null, {
      status: 302,
      headers: { Location: clippingAssetUrl(path.basename(filename)) },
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
