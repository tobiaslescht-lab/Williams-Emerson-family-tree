import { getFile } from "../../../../src/lib/comments.js";
import { requireOwner } from "../../../../src/lib/owner.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, context) {
  const id = (await context.params).id;
  const owner = await requireOwner(request);
  const file = await getFile(id, { owner: owner.ok });
  if (!file) return new Response("Not found", { status: 404 });
  const data = file.data instanceof Uint8Array ? file.data : Buffer.from(file.data);
  return new Response(data, {
    headers: {
      "content-type": file.content_type,
      "content-disposition": `inline; filename="${String(file.filename).replace(/"/g, "")}"`,
      "cache-control": owner.ok ? "private, no-store" : "private, max-age=60",
      "x-content-type-options": "nosniff",
    },
  });
}
