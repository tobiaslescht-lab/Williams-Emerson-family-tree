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
    <a href="/map">Map</a>
    <a href="/bios_deep.md">Download bios</a>
    <a href="/comments">Comments &amp; corrections</a>
  </nav>
</div>`;
}

export function pageShell({ title, body, footerUrl }) {
  const footer = footerUrl
    ? `<footer id="site-footer"><a href="${escapeHtml(footerUrl)}" target="_blank" rel="noopener">All newspaper articles (Google Drive)</a></footer>`
    : "";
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
${footer}
</body>
</html>`;
}
