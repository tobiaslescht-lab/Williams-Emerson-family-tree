import { serveContentFile } from "../../src/lib/content.js";

export const runtime = "nodejs";

export async function GET() {
  const response = await serveContentFile(["transcription.md"]);
  return response ?? new Response("Not found", { status: 404 });
}
