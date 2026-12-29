import { requireOwner } from "../../src/lib/owner.js";
import { pageShell } from "../../src/lib/html.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const owner = await requireOwner(request);
  if (!owner.ok) return owner.response;

  const body = `
<h1>Review comments</h1>
<p class="muted">Hide, delete, or mark a submission as incorporated. Export the list to update the tree.</p>
<div class="owner-toolbar">
  <a href="/api/owner/export?format=json">Export JSON</a>
  <a class="secondary" href="/api/owner/export?format=csv">Export CSV</a>
</div>
<p id="commentEmpty" class="muted">No comments yet.</p>
<ul id="commentList" class="comment-list"></ul>
<script src="/owner.js"></script>`;
  return new Response(pageShell({ title: "Review comments", body }), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store" },
  });
}
