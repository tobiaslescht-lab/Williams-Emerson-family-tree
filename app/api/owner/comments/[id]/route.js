import { deleteComment, setCommentStatus } from "../../../../../src/lib/comments.js";
import { requireOwner } from "../../../../../src/lib/owner.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request, context) {
  const owner = await requireOwner(request);
  if (!owner.ok) return owner.response;
  const id = (await context.params).id;
  const body = await request.json().catch(() => ({}));
  const result = await setCommentStatus(id, body.status);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}

export async function DELETE(request, context) {
  const owner = await requireOwner(request);
  if (!owner.ok) return owner.response;
  const id = (await context.params).id;
  const result = await deleteComment(id);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}
