import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const sourcePath = path.join(root, "data", "article-boxes-full.json");
const imageDir = path.join(root, "content", "newspapers", "clippings");
const outPath = path.join(root, "data", "article-boxes.json");
const DISPLAY_WIDTH = 2400;

function jpegSize(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    throw new Error("not a JPEG");
  }
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const length = buffer.readUInt16BE(offset + 2);
    const sof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);
    if (sof) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + length;
  }
  throw new Error("JPEG size not found");
}

function scaleBox(box, fullWidth, fullHeight, width, height) {
  const sx = width / fullWidth;
  const sy = height / fullHeight;
  const x1 = Math.max(0, Math.min(width, Math.round(box[0] * sx)));
  const y1 = Math.max(0, Math.min(height, Math.round(box[1] * sy)));
  const x2 = Math.max(0, Math.min(width, Math.round(box[2] * sx)));
  const y2 = Math.max(0, Math.min(height, Math.round(box[3] * sy)));
  if (x2 <= x1 || y2 <= y1) {
    throw new Error(`empty box after scaling: ${box.join(",")}`);
  }
  return [x1, y1, x2, y2];
}

const source = JSON.parse(await readFile(sourcePath, "utf8"));
const names = Object.keys(source).sort();
const images = new Set(
  (await readdir(imageDir)).filter((name) => /\.jpe?g$/i.test(name)),
);

const scaled = {};
const missing = [];
for (const name of names) {
  if (!images.has(name)) {
    missing.push(name);
    continue;
  }
  const record = source[name];
  const size = jpegSize(await readFile(path.join(imageDir, name)));
  if (size.width !== DISPLAY_WIDTH) {
    throw new Error(`${name} is ${size.width}px wide, expected ${DISPLAY_WIDTH}`);
  }
  scaled[name] = {
    width: size.width,
    height: size.height,
    boxes: record.boxes_full_res_x1y1x2y2.map((box) =>
      scaleBox(box, record.full_width, record.full_height, size.width, size.height),
    ),
  };
}

if (missing.length) {
  throw new Error(`missing clipping images:\n${missing.join("\n")}`);
}

await writeFile(outPath, `${JSON.stringify(scaled, null, 2)}\n`);
console.log(`scale-article-boxes: ${names.length} clipping(s)`);
