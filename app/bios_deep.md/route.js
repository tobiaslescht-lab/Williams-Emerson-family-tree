import { readFile } from "node:fs/promises";
import path from "node:path";
import { addDriveLinksToBios, loadDriveArticles } from "../../src/lib/drive.js";

export const runtime = "nodejs";

export async function GET() {
  const filePath = path.join(process.cwd(), "content", "bios_deep.md");
  let text;
  try {
    text = await readFile(filePath, "utf8");
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const drive = await loadDriveArticles();
  const body = addDriveLinksToBios(text, drive.byPath);
  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": 'attachment; filename="bios_deep.md"',
      "cache-control": "public, max-age=300",
    },
  });
}
