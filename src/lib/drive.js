import { readFile } from "node:fs/promises";
import path from "node:path";

const DRIVE_FILE = path.join(process.cwd(), "drive_article_links.json");
const DRIVE_URL = /^https:\/\/drive\.google\.com\//;

let cache;

function safeDriveUrl(value) {
  return typeof value === "string" && DRIVE_URL.test(value) ? value : null;
}

export async function loadDriveArticles() {
  if (cache) return cache;
  const raw = JSON.parse(await readFile(DRIVE_FILE, "utf8"));
  const byPath = {};
  const byName = {};
  for (const article of raw.articles || []) {
    const clippingPath = article?.original_clipping_path;
    const url = safeDriveUrl(article?.drive_view_url);
    if (typeof clippingPath !== "string" || !url) continue;
    byPath[clippingPath] = url;
    byName[path.basename(clippingPath)] = url;
  }
  const folderUrl = safeDriveUrl(raw.folder_url);
  cache = { folderUrl, byPath, byName };
  return cache;
}

export function driveLinksJson(byPath) {
  return JSON.stringify(byPath).replace(/</g, "\\u003c");
}

export function addDriveLinksToBios(text, byPath) {
  const withSaved = text.replace(
    /\[saved page image\]\((newspapers\/clippings\/[^)]+)\)( \(\[Read on Google Drive\]\([^)]+\)\))?/g,
    (match, clippingPath, already) => {
      if (already) return match;
      const url = byPath[clippingPath];
      if (!url) return match;
      return `[saved page image](${clippingPath}) ([Read on Google Drive](${url}))`;
    },
  );
  return withSaved.replace(
    /\[([^\]]+)\]\((newspapers\/clippings\/[^)]+)\)( \(\[Read on Google Drive\]\([^)]+\)\))?/g,
    (match, label, clippingPath, already) => {
      if (already || label === "saved page image") return match;
      const url = byPath[clippingPath];
      if (!url) return match;
      return `[${label}](${clippingPath}) ([Read on Google Drive](${url}))`;
    },
  );
}

export function addDriveLinksToNewspaperText(text, byName) {
  const lines = [];
  for (const [name, url] of Object.entries(byName)) {
    if (text.includes(name) && !text.includes(url)) {
      lines.push(`Read on Google Drive: ${url}`);
    }
  }
  if (!lines.length) return text;
  return `${lines.join("\n")}\n\n${text}`;
}
