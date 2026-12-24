// POST /api/_site/contact — keeps a visitor's message in D1 (shipsite_contact_messages), the shape the
// owner's Studio inbox reads. Rate-limited per visitor (QA's visit header when present).
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 40;
const hits = new Map();

export function visitorKey(request) {
  const visit = request.headers.get("x-shipsite-qa-visit");
  if (visit) return `visit:${visit.slice(0, 64)}`;
  const country = request.cf?.country ?? "";
  return `ip:${country}:${(request.headers.get("cf-connecting-ip") || "local").slice(0, 64)}`;
}

// Each caller passes its own limit and window (contact messages are few, events are many).
export function rateLimited(key, now = Date.now(), { limit = LIMIT, windowMs = WINDOW_MS } = {}) {
  const since = now - windowMs;
  for (const [k, t] of hits) if (t < since) hits.delete(k);
  const times = (hits.get(key) ?? []).filter((t) => t >= since);
  if (times.length >= limit) return true;
  times.push(now);
  hits.set(key, times);
  return false;
}

const id16 = (prefix) => prefix + [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");

export function contactRoutes({ pathname, method }, request, env) {
  if (pathname !== "/api/_site/contact" || method !== "POST") return null;
  return (async () => {
    const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    if (!env.DB) return json({ ok: false, error: "database_unavailable" }, 503);
    if (rateLimited(`contact:${visitorKey(request)}`)) return json({ ok: false, error: "rate_limited" }, 429);
    let body;
    try { body = await request.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
    const trim = (v) => (typeof v === "string" ? v.trim() : "");
    const name = trim(body?.name).slice(0, 200);
    const email = trim(body?.email).slice(0, 200);
    const message = trim(body?.message).slice(0, 8000);
    const path = (trim(body?.path) || "/").slice(0, 200);
    if (!message) return json({ ok: false, error: "message_required" }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "email_invalid" }, 400);
    try {
      await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)")
        .bind(id16("msg_"), path, JSON.stringify({ name, email, message }), new Date().toISOString()).run();
    } catch {
      return json({ ok: false, error: "store_failed" }, 500);
    }
    return json({ ok: true }, 201);
  })();
}
