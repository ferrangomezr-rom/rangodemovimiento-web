"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [notice, setNotice] = useState("");
  const lock = useRef(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("error");
      setNotice("Escribe un email válido.");
      return;
    }
    lock.current = true;
    setStatus("sending");
    setNotice("");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      if (!response.ok) throw new Error("fail");
      setStatus("ok");
      setNotice("Listo. Te aviso cuando salga la primera edición.");
      setEmail("");
    } catch {
      setStatus("error");
      setNotice("No se pudo enviar ahora mismo. Inténtalo de nuevo.");
    } finally {
      lock.current = false;
    }
  }

  return (
    <form id="lista" onSubmit={onSubmit}>
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </label>
      </div>
      <div className="waitlist-row">
        <div className="field">
          <label className="field-label" htmlFor="waitlist-email">
            Email
          </label>
          <input
            id="waitlist-email"
            type="email"
            autoComplete="email"
            value={email}
            maxLength={200}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Avísame"}
        </button>
      </div>
      <p className={status === "ok" ? "form-ok" : "form-err"} role="status">
        {notice}
      </p>
      <p className="form-note">
        Uso tu email solo para avisarte cuando salga la primera edición. <Link href="/privacidad">Privacidad</Link>
      </p>
    </form>
  );
}
