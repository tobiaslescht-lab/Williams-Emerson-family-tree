import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadDriveArticles } from "../../../src/lib/drive.js";
import { escapeHtml, pageShell } from "../../../src/lib/html.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const rows = JSON.parse(await readFile(path.join(process.cwd(), "data", "map-unresolved.json"), "utf8"));
  const items = rows
    .map((row) => `<li><strong>${escapeHtml(row.place)}</strong> — ${escapeHtml(row.detail)}</li>`)
    .join("\n");
  const body = `<h1>Places not pinned</h1>
<p>These places are named in the records, but not as a town or parish that could be placed on the map.</p>
<ul class="unresolved-list">${items}</ul>
<p><a href="/map">Back to the map</a></p>`;
  const drive = await loadDriveArticles();
  return new Response(pageShell({ title: "Places not pinned", body, footerUrl: drive.folderUrl }), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
