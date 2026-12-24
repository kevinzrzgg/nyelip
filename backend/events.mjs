// POST /api/_site/events — the kit's aggregate event ({name, path, props, sid}); kept in D1 (shipsite_events).
// Only the Worker's own payment code may write purchase, refund, paid_task, checkout_started and checkout_completed.
import { rateLimited, visitorKey } from "./contact.mjs";

const WORKER_ONLY = new Set(["purchase", "refund", "paid_task", "checkout_started", "checkout_completed"]);
const id16 = (prefix) => prefix + [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");

function shortProps(value) {
  const out = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, item] of Object.entries(value).slice(0, 30)) {
    if (item === null || item === undefined) continue;
    if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") out[key.slice(0, 40)] = String(item).slice(0, 120);
  }
  return out;
}

export function eventRoutes({ pathname, method }, request, env) {
  if (pathname !== "/api/_site/events" || method !== "POST") return null;
  return (async () => {
    const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    if (!env.DB) return json({ ok: false, error: "database_unavailable" }, 503);
    // Events are fire-and-forget: past the limit an event is dropped, never refused (no 429 in a visitor's console).
    if (rateLimited(`events:${visitorKey(request)}`, Date.now(), { limit: 240, windowMs: 60 * 60 * 1000 })) return json({ ok: true, dropped: true }, 202);
    let body;
    let text = "";
    try {
      text = await request.text();
      body = text ? JSON.parse(text) : {};
    } catch { return json({ ok: false, error: "invalid_json" }, 400); }
    const event = Array.isArray(body?.events) ? body.events[0] : body;
    const name = typeof event?.name === "string" ? event.name : "";
    if (WORKER_ONLY.has(name)) return json({ ok: false, error: "worker_only_event" }, 400);
    if (!/^[a-z][a-z0-9_]{1,39}$/.test(name)) return json({ ok: false, error: "invalid_event_name" }, 400);
    const headers = request.headers;
    const props = shortProps(event.props);
    if (headers.get("x-shipsite-probe") === "1" || headers.get("x-shipsite-qa-visit")) props.probe = 1;
    const query = new URL(request.url).searchParams;
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
      const value = query.get(key);
      if (value && /^(page|entrance|tool|result)/.test(value)) props[key] = value.slice(0, 40);
    }
    const path = (typeof event.path === "string" ? event.path : "/").slice(0, 200);
    const sid = typeof event.sid === "string" ? event.sid.slice(0, 64) : "";
    try {
      await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(id16("evt_"), name, path, JSON.stringify(props), new Date().toISOString(), sid).run();
    } catch {
      return json({ ok: false, error: "store_failed" }, 500);
    }
    return json({ ok: true }, 202);
  })();
}
