import { createHash, randomUUID } from "node:crypto";
import { sql } from "./db.js";
import { personName } from "./people.js";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const RATE_LIMIT = 8;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
]);

export function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function hashIp(ip) {
  return createHash("sha256").update(ip).digest("hex");
}

function cleanText(value, max) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function detectType(buffer, declared) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return "image/png";
  if (buffer.length >= 6 && buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) return "image/gif";
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  if (buffer.length >= 5 && buffer.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  if (ALLOWED_TYPES.has(declared)) return null;
  return null;
}

function safeFilename(name) {
  const base = String(name || "upload").split(/[/\\]/).pop() || "upload";
  return base.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "upload";
}

export async function listPublicComments(personId) {
  const params = [];
  let where = "c.status in ('visible', 'incorporated')";
  if (personId) {
    params.push(personId);
    where += " and c.person_id = $1";
  }
  const rows = await sql(
    `select c.id, c.person_id, c.person_name, c.author_name, c.relationship, c.message, c.status, c.created_at,
            f.id as file_id, f.filename, f.content_type, f.size_bytes
       from comments c
       left join comment_files f on f.comment_id = c.id
      where ${where}
      order by c.created_at desc`,
    params,
  );
  return rows.map(publicComment);
}

export async function listOwnerComments() {
  const rows = await sql(
    `select c.id, c.person_id, c.person_name, c.author_name, c.relationship, c.message, c.status, c.created_at,
            f.id as file_id, f.filename, f.content_type, f.size_bytes
       from comments c
       left join comment_files f on f.comment_id = c.id
      order by c.created_at desc`,
  );
  return rows.map(publicComment);
}

function publicComment(row) {
  return {
    id: row.id,
    person_id: row.person_id,
    person_name: row.person_name,
    author_name: row.author_name,
    relationship: row.relationship,
    message: row.message,
    status: row.status,
    created_at: row.created_at,
    file: row.file_id
      ? {
          id: row.file_id,
          filename: row.filename,
          content_type: row.content_type,
          size_bytes: row.size_bytes,
        }
      : null,
  };
}

export async function createComment(request) {
  const form = await request.formData();
  const honeypot = String(form.get("website") ?? "").trim();
  if (honeypot !== "") {
    return { ok: true, ignored: true };
  }

  const authorName = cleanText(form.get("author_name"), 80);
  const relationship = cleanText(form.get("relationship"), 80);
  const message = String(form.get("message") ?? "").trim().slice(0, 4000);
  const personIdRaw = cleanText(form.get("person_id"), 80);
  const personId = personIdRaw || null;

  if (!authorName) return { ok: false, status: 400, error: "Name is required." };
  if (!message) return { ok: false, status: 400, error: "Message is required." };

  let resolvedName = null;
  if (personId) {
    resolvedName = await personName(personId);
    if (!resolvedName) return { ok: false, status: 400, error: "Unknown person." };
  }

  const ipHash = hashIp(clientIp(request));
  const recent = await sql(
    `select count(*)::int as n from comments
      where ip_hash = $1 and created_at > now() - interval '1 hour'`,
    [ipHash],
  );
  if ((recent[0]?.n ?? 0) >= RATE_LIMIT) {
    return { ok: false, status: 429, error: "Too many submissions. Try again later." };
  }

  const file = form.get("file");
  let upload = null;
  if (file && typeof file === "object" && typeof file.arrayBuffer === "function" && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) {
      return { ok: false, status: 400, error: "File must be 10 MB or smaller." };
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.length > MAX_FILE_BYTES) {
      return { ok: false, status: 400, error: "File must be 10 MB or smaller." };
    }
    const contentType = detectType(buffer, file.type);
    if (!contentType) {
      return { ok: false, status: 400, error: "Upload an image or PDF." };
    }
    upload = {
      id: randomUUID(),
      filename: safeFilename(file.name),
      contentType,
      size: buffer.length,
      data: buffer,
    };
  }

  const id = randomUUID();
  await sql(
    `insert into comments (id, person_id, person_name, author_name, relationship, message, status, ip_hash)
     values ($1, $2, $3, $4, $5, $6, 'visible', $7)`,
    [id, personId, resolvedName, authorName, relationship, message, ipHash],
  );
  if (upload) {
    await sql(
      `insert into comment_files (id, comment_id, filename, content_type, size_bytes, data)
       values ($1, $2, $3, $4, $5, $6)`,
      [upload.id, id, upload.filename, upload.contentType, upload.size, upload.data],
    );
  }
  return { ok: true, id };
}

export async function setCommentStatus(id, status) {
  if (!["visible", "hidden", "incorporated"].includes(status)) {
    return { ok: false, status: 400, error: "Unknown status." };
  }
  const rows = await sql(`update comments set status = $2 where id = $1 returning id`, [id, status]);
  if (!rows.length) return { ok: false, status: 404, error: "Not found." };
  return { ok: true };
}

export async function deleteComment(id) {
  const rows = await sql(`delete from comments where id = $1 returning id`, [id]);
  if (!rows.length) return { ok: false, status: 404, error: "Not found." };
  return { ok: true };
}

export async function getFile(fileId, { owner = false } = {}) {
  const rows = await sql(
    `select f.id, f.filename, f.content_type, f.size_bytes, f.data, c.status
       from comment_files f
       join comments c on c.id = f.comment_id
      where f.id = $1`,
    [fileId],
  );
  const row = rows[0];
  if (!row) return null;
  if (!owner && row.status === "hidden") return null;
  return row;
}

export function csvEscape(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}
