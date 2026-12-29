import path from "node:path";
import { clippingAssetUrl, serveContentFile } from "../../../src/lib/content.js";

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

  const served = await serveContentFile(["newspapers", ...parts]);
  return served ?? new Response("Not found", { status: 404 });
}
