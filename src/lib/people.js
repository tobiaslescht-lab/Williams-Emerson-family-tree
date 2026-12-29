import { readFile } from "node:fs/promises";
import path from "node:path";

const cache = globalThis;

export async function loadPeople() {
  const html = await readFile(path.join(process.cwd(), "content", "family_tree.html"), "utf8");
  if (cache.peopleIndex && cache.peopleHtml === html) return cache.peopleIndex;
  const marker = "const PEOPLE = ";
  const start = html.indexOf(marker);
  if (start < 0) throw new Error("family_tree.html is missing the PEOPLE list");
  const jsonStart = start + marker.length;
  const jsonEnd = html.indexOf(";\n", jsonStart);
  if (jsonEnd < 0) throw new Error("family_tree.html PEOPLE list is incomplete");
  const people = JSON.parse(html.slice(jsonStart, jsonEnd));
  const byId = new Map();
  for (const person of people) {
    if (person && typeof person.id === "string" && typeof person.name === "string") {
      byId.set(person.id, person.name);
    }
  }
  cache.peopleIndex = byId;
  cache.peopleHtml = html;
  return byId;
}

export async function personName(id) {
  if (!id) return null;
  const people = await loadPeople();
  return people.get(id) ?? null;
}
