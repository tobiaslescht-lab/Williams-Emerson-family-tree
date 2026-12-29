import { escapeHtml, siteBar } from "./html.js";

function pageTitle(filename) {
  return filename.replace(/\.jpe?g$/i, "").replace(/_/g, " ");
}

export function clippingViewHtml({ filename, imageUrl, boxes, driveUrl }) {
  const title = pageTitle(filename);
  const payload = JSON.stringify({
    width: boxes?.width || 0,
    height: boxes?.height || 0,
    boxes: boxes?.boxes || [],
  }).replace(/</g, "\\u003c");
  const drive = driveUrl
    ? `<a class="drive-link" href="${escapeHtml(driveUrl)}" target="_blank" rel="noopener">Read on Google Drive</a>`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/clipping-view.css?v=2">
</head>
<body class="plain-page clip-page">
${siteBar()}
<div class="clip-bar">
  <h1>${escapeHtml(title)}</h1>
  <div class="clip-actions">
    <button type="button" id="clip-toggle" aria-pressed="false">Show full page</button>
    ${drive}
  </div>
  <div class="clip-picks" id="clip-picks" hidden></div>
</div>
<div class="clip-stage" id="clip-stage">
  <div class="clip-frame" id="clip-frame">
    <img id="clip-image" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(title)}">
  </div>
</div>
<script type="application/json" id="clip-data">${payload}</script>
<script src="/clipping-view.js?v=2"></script>
</body>
</html>`;
}
