"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export function ContactForm({ ui }: { ui: UiStrings }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if (!data.name?.trim() || !data.email?.trim() || !data.message?.trim()) {
      setStatus("failed");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, path: location.pathname }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("failed");
    }
  };
  const message =
    status === "sending" ? ui.contactSending
    : status === "sent" ? ui.contactSent
    : status === "failed" ? (ui.contactFailed)
    : "";
  return (
    <form className="contact-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="cf-name">{ui.contactName}</label>
        <input id="cf-name" name="name" type="text" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="cf-email">{ui.contactEmail}</label>
        <input id="cf-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor="cf-message">{ui.contactMessage}</label>
        <textarea id="cf-message" name="message" rows={7} required />
      </div>
      <button className="ss-primary" type="submit" aria-busy={status === "sending" || undefined} disabled={status === "sending"}>
        {status === "sending" ? ui.contactSending : ui.contactSend}
      </button>
      <p className="status" data-shipsite-status role="status" aria-live="polite">{message}</p>
    </form>
  );
}
