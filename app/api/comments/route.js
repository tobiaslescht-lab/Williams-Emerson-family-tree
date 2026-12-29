import { createComment, listPublicComments } from "../../../src/lib/comments.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const personId = new URL(request.url).searchParams.get("person_id");
  const comments = await listPublicComments(personId || null);
  return Response.json({ comments }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request) {
  try {
    const result = await createComment(request);
    if (!result.ok) {
      return Response.json({ error: result.error }, { status: result.status });
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    return Response.json({ error: "Could not submit." }, { status: 400 });
  }
}
