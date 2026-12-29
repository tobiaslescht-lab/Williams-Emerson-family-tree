import { loadDriveArticles } from "../../src/lib/drive.js";
import { pageShell } from "../../src/lib/html.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const body = `
<h1>Comments &amp; corrections</h1>
<p>For a missing person or another item that is not about one person. For someone already in the tree, open that person's biography.</p>
<form id="generalForm" class="comment-form">
  <div class="hp"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <label>Your name <input type="text" name="author_name" required maxlength="80"></label>
  <label>Relationship to the family (optional) <input type="text" name="relationship" maxlength="80"></label>
  <label>Message <textarea name="message" required maxlength="4000"></textarea></label>
  <label>Photo or PDF (optional, up to 10 MB) <input type="file" name="file" accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"></label>
  <p><button type="submit">Submit</button></p>
  <p id="formStatus" class="comment-status" hidden></p>
</form>
<h2>All submissions</h2>
<p class="muted">Newest first.</p>
<p id="commentEmpty" class="muted">No comments yet.</p>
<ul id="commentList" class="comment-list"></ul>
<script src="/comments-page.js"></script>`;
  const drive = await loadDriveArticles();
  return new Response(pageShell({ title: "Comments & corrections", body, footerUrl: drive.folderUrl }), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
