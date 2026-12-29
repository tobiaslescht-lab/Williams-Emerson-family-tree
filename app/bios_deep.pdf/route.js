import { serveContentFile } from "../../src/lib/content.js";

export const runtime = "nodejs";

export async function GET() {
  const response = await serveContentFile(["bios_deep.pdf"], { downloadName: "bios_deep.pdf" });
  return response ?? new Response("Not found", { status: 404 });
}
