import { serveContentFile } from "../../../src/lib/content.js";

export const runtime = "nodejs";

export async function GET(_request, context) {
  const parts = (await context.params).path || [];
  if (!parts.length || parts.some((part) => part.includes(".."))) {
    return new Response("Not found", { status: 404 });
  }
  const served = await serveContentFile(["records", ...parts]);
  return served ?? new Response("Not found", { status: 404 });
}
