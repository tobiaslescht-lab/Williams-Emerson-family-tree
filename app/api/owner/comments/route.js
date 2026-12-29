import { listOwnerComments } from "../../../../src/lib/comments.js";
import { requireOwner } from "../../../../src/lib/owner.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const owner = await requireOwner(request);
  if (!owner.ok) return owner.response;
  const comments = await listOwnerComments();
  return Response.json({ comments }, { headers: { "cache-control": "private, no-store" } });
}
