import { csvEscape, listOwnerComments } from "../../../../src/lib/comments.js";
import { requireOwner } from "../../../../src/lib/owner.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const owner = await requireOwner(request);
  if (!owner.ok) return owner.response;
  const comments = await listOwnerComments();
  const format = new URL(request.url).searchParams.get("format") === "csv" ? "csv" : "json";

  if (format === "csv") {
    const header = ["id", "created_at", "status", "person_id", "person_name", "author_name", "relationship", "message", "filename"];
    const lines = [header.join(",")];
    for (const item of comments) {
      lines.push([
        item.id,
        item.created_at,
        item.status,
        item.person_id,
        item.person_name,
        item.author_name,
        item.relationship,
        item.message,
        item.file?.filename ?? "",
      ].map(csvEscape).join(","));
    }
    return new Response(lines.join("\n") + "\n", {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="comments.csv"',
        "cache-control": "private, no-store",
      },
    });
  }

  return new Response(JSON.stringify({ comments }, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="comments.json"',
      "cache-control": "private, no-store",
    },
  });
}
