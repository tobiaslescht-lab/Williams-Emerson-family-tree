import { renderTreePage } from "../../src/lib/tree.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const html = await renderTreePage();
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
