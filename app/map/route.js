import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadDriveArticles } from "../../src/lib/drive.js";
import { escapeHtml, siteBar } from "../../src/lib/html.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const drive = await loadDriveArticles();
  const footer = drive.folderUrl
    ? `<footer id="site-footer"><a href="${escapeHtml(drive.folderUrl)}" target="_blank" rel="noopener">All newspaper articles (Google Drive)</a></footer>`
    : "";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Map · Williams – Emerson Family Tree</title>
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/vendor/leaflet/leaflet.css">
<link rel="stylesheet" href="/vendor/markercluster/MarkerCluster.css">
<link rel="stylesheet" href="/vendor/markercluster/MarkerCluster.Default.css">
<link rel="stylesheet" href="/map.css">
</head>
<body class="map-page">
${siteBar()}
<main class="map-main">
  <div class="map-toolbar">
    <h1>Map</h1>
    <button type="button" id="filterToggle" aria-expanded="false" aria-controls="mapFilters">Filters</button>
  </div>
  <form id="mapFilters" class="map-filters">
    <fieldset>
      <legend>Event</legend>
      <label><input type="checkbox" name="type" value="birth" checked> Birth</label>
      <label><input type="checkbox" name="type" value="baptism" checked> Baptism</label>
      <label><input type="checkbox" name="type" value="marriage" checked> Marriage</label>
      <label><input type="checkbox" name="type" value="residence" checked> Residence</label>
      <label><input type="checkbox" name="type" value="death" checked> Death</label>
      <label><input type="checkbox" name="type" value="burial" checked> Burial</label>
      <label><input type="checkbox" name="type" value="probate" checked> Probate address</label>
    </fieldset>
    <fieldset>
      <legend>Family</legend>
      <label><input type="radio" name="side" value="all" checked> Both</label>
      <label><input type="radio" name="side" value="williams"> Williams</label>
      <label><input type="radio" name="side" value="emerson"> Emerson–Hartley</label>
    </fieldset>
    <fieldset class="year-filter">
      <legend>Years</legend>
      <label>From <input type="range" id="yearFrom" min="1650" max="2026" value="1650"></label>
      <label>To <input type="range" id="yearTo" min="1650" max="2026" value="2026"></label>
      <p id="yearLabel">1650–2026, and events with no year</p>
    </fieldset>
    <p id="personFilter" class="person-filter" hidden></p>
  </form>
  <div class="map-legend" id="mapLegend"></div>
  <div id="map" role="application" aria-label="Family places"></div>
  <section id="placePanel" class="place-panel" hidden>
    <button type="button" id="placeClose" class="place-close">Close</button>
    <h2 id="placeTitle"></h2>
    <ul id="placeList"></ul>
  </section>
  <p class="map-note">Pins are towns and parishes named in the family records. <a href="/map/unresolved">Places not pinned</a>.</p>
</main>
${footer}
<script src="/vendor/leaflet/leaflet.js"></script>
<script src="/vendor/markercluster/leaflet.markercluster.js"></script>
<script src="/map.js"></script>
</body>
</html>`;
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
