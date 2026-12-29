export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export function siteBar() {
  return `<div id="site-bar">
  <div class="site-title">Williams – Emerson Family Tree</div>
  <nav>
    <a href="/">Tree</a>
    <a href="/bios_deep.pdf">Download bios PDF</a>
    <a href="/comments">Comments &amp; corrections</a>
  </nav>
</div>`;
}

export function pageShell({ title, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="/site.css">
</head>
<body class="plain-page">
${siteBar()}
<main class="plain-main">
${body}
</main>
</body>
</html>`;
}
