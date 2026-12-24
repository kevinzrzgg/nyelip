// POST /api/_site/contact — stores a visitor's message in D1 (contact_messages).
export function contactRoutes({ pathname, method }, request, env) {
  if (pathname !== "/api/_site/contact" || method !== "POST") return null;
  return (async () => {
    const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    if (!env.DB) return json({ ok: false, error: "database_unavailable" }, 503);
    let body;
    try { body = await request.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
    const trim = (v) => (typeof v === "string" ? v.trim() : "");
    const name = trim(body?.name).slice(0, 200);
    const email = trim(body?.email).slice(0, 200);
    const message = trim(body?.message).slice(0, 8000);
    const page = trim(body?.path).slice(0, 200) || "/";
    if (!message) return json({ ok: false, error: "message_required" }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "email_invalid" }, 400);
    try {
      await env.DB.prepare("INSERT INTO contact_messages (name, email, message, path, page, created_at) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(name, email, message, page, page, new Date().toISOString()).run();
    } catch {
      return json({ ok: false, error: "store_failed" }, 500);
    }
    return json({ ok: true }, 201);
  })();
}
