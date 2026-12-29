import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const root = path.join(process.cwd(), "data");
  const [events, places] = await Promise.all([
    readFile(path.join(root, "map-events.json"), "utf8"),
    readFile(path.join(root, "map-places.json"), "utf8"),
  ]);
  return new Response(JSON.stringify({ events: JSON.parse(events), places: JSON.parse(places) }), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
