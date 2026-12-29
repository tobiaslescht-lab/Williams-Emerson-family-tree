import { readFile } from "node:fs/promises";
import path from "node:path";

const BOX_FILE = path.join(process.cwd(), "data", "article-boxes.json");

let cache;

export async function loadArticleBoxes() {
  if (cache) return cache;
  cache = JSON.parse(await readFile(BOX_FILE, "utf8"));
  return cache;
}

export async function articleBoxesFor(filename) {
  const all = await loadArticleBoxes();
  const record = all[filename];
  if (!record || !Array.isArray(record.boxes) || !record.boxes.length) return null;
  return record;
}
