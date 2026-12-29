import { getIdentity } from "../../cursor/identity.js";

const OWNER_USER_ID = 429224932;
const OWNER_EMAIL = "tobiaslescht@gmail.com";

export async function requireOwner(request) {
  const identity = await getIdentity(request);
  if (!identity.verified) {
    return {
      ok: false,
      response: new Response("Sign in with Grok Bot to review comments.", {
        status: 401,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store" },
      }),
    };
  }
  if (identity.kind !== "person") {
    return {
      ok: false,
      response: new Response("Not allowed.", {
        status: 403,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store" },
      }),
    };
  }

  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  if (!published) return { ok: true, identity };

  const email = String(identity.email || "").trim().toLowerCase();
  if (identity.userId === OWNER_USER_ID || email === OWNER_EMAIL) {
    return { ok: true, identity };
  }

  return {
    ok: false,
    response: new Response("Not allowed.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store" },
    }),
  };
}
