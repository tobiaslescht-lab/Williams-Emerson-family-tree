import { readFile } from "node:fs/promises";
import path from "node:path";
import { driveLinksJson, loadDriveArticles } from "./drive.js";
import { escapeHtml } from "./html.js";

const SITE_HEAD = `
<style>
#site-bar{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 14px;background:#fff;border-bottom:1px solid #e1dbd0;z-index:40}
#site-bar .site-title{font-family:Georgia,'Times New Roman',serif;font-size:1rem;font-weight:700;color:#1e242b}
#site-bar nav{display:flex;gap:14px;flex-wrap:wrap;font-size:.84rem}
#site-bar a{color:#244775;text-decoration:none}
#site-bar a:hover{text-decoration:underline}
.comment-box{margin-top:18px;padding-top:12px;border-top:1px solid #ece7df}
.comment-box h3{font-size:.76rem;text-transform:uppercase;letter-spacing:.05em;color:#5c6672;margin:0 0 8px}
.comment-list{list-style:none;padding:0;margin:0 0 12px}
.comment-list li{padding:8px 0;border-bottom:1px solid #f0ece4}
.comment-meta{font-size:.75rem;color:#5c6672;margin-bottom:3px}
.comment-text{white-space:pre-wrap;font-size:.84rem}
.comment-form label{display:block;font-size:.78rem;margin:8px 0 3px}
.comment-form input[type=text],.comment-form textarea{width:100%;padding:7px 8px;border:1px solid #cfd6df;border-radius:6px;font:inherit;background:#fff}
.comment-form textarea{min-height:84px;resize:vertical}
.comment-form .hp{position:absolute;left:-9999px;height:0;overflow:hidden}
.comment-form button{margin-top:10px;padding:7px 12px;border:1px solid #244775;background:#244775;color:#fff;border-radius:6px;font-size:.82rem;cursor:pointer}
.comment-form .hint,.comment-status{font-size:.75rem;color:#5c6672;margin-top:6px}
.comment-empty{font-size:.82rem;color:#5c6672;margin:0 0 10px}
#site-footer{flex-shrink:0;padding:6px 14px;background:#fff;border-top:1px solid #e1dbd0;font-size:.78rem}
#site-footer a{color:#244775;text-decoration:none}
#site-footer a:hover{text-decoration:underline}
@media(max-width:720px){#site-bar{padding:8px 10px}#site-bar .site-title{font-size:.92rem}}
</style>`;

export async function renderTreePage() {
  let html = await readFile(path.join(process.cwd(), "content", "family_tree.html"), "utf8");
  if (!html.includes("</head>") || !html.includes("<body>") || !html.includes("</body>")) {
    throw new Error("family_tree.html is missing expected page tags");
  }
  const drive = await loadDriveArticles();
  html = html.replace(/<title>[^<]*<\/title>/, "<title>Williams – Emerson Family Tree</title>");
  html = html.replace("</head>", `${SITE_HEAD}\n</head>`);
  html = html.replace(
    "<body>",
    `<body>
<div id="site-bar">
  <div class="site-title">Williams – Emerson Family Tree</div>
  <nav>
    <a href="/map">Map</a>
    <a href="/bios_deep.md">Download bios</a>
    <a href="/comments">Comments &amp; corrections</a>
  </nav>
</div>`,
  );
  const footer = drive.folderUrl
    ? `<div id="site-footer"><a href="${escapeHtml(drive.folderUrl)}" target="_blank" rel="noopener">All newspaper articles (Google Drive)</a></div>`
    : "";
  html = html.replace(
    "</body>",
    `${footer}
<script type="application/json" id="drive-articles">${driveLinksJson(drive.byPath)}</script>
<script src="/drive-links.js"></script>
<script src="/tree-comments.js"></script>
<script src="/tree-map.js"></script>
</body>`,
  );
  return html;
}
