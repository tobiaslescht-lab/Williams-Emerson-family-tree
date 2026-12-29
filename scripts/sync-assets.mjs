import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const srcDir = path.join("content", "newspapers", "clippings");
const destDir = path.join("public", "__cursor", "assets", "newspapers", "clippings");

await mkdir(destDir, { recursive: true });

let copied = 0;
let entries = [];
try {
  entries = await readdir(srcDir);
} catch {
  entries = [];
}

for (const name of entries) {
  if (!/\.jpe?g$/i.test(name)) continue;
  const from = path.join(srcDir, name);
  const info = await stat(from);
  if (!info.isFile()) continue;
  await copyFile(from, path.join(destDir, name));
  copied += 1;
}

console.log(`sync-assets: ${copied} clipping image(s)`);
