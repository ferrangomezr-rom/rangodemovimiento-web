"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LANGS, type Lang } from "@/lib/map";
import { contactCopy } from "@/lib/contact";

export function ContactDesk() {
  const [lang, setLang] = useState<Lang>("es");
  const text = contactCopy[lang];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [preferred, setPreferred] = useState<"es" | "ca">("es");
  const [topic, setTopic] = useState("talk");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [notice, setNotice] = useState("");
  const lock = useRef(false);

  useEffect(() => {
    document.title = `${text.title} — ROM`;
    document.documentElement.lang = lang;
  }, [lang, text.title]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus("error");
      setNotice(text.invalid);
      return;
    }
    lock.current = true;
    setStatus("sending");
    setNotice("");
    const payload = { name, email, preferred, topic, message, lang, website };
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("fail");
      setStatus("ok");
      setNotice(text.success);
      setName("");
      setEmail("");
      setMessage("");
      setTopic("talk");
    } catch {
      setStatus("error");
      setNotice(text.error);
    } finally {
      lock.current = false;
    }
  }

  return (
    <>
      <div className="tool-head">
        <div>
          <p className="kicker">{text.kicker}</p>
          <h1>{text.title}</h1>
        </div>
        <div className="lang" role="group" aria-label="Idioma">
          {LANGS.map((code) => (
            <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <p className="hero-lede">{text.lede}</p>
      <p className="quiet">{text.reply}</p>

      <div className="grid-3" style={{ marginTop: "1.6rem" }}>
        {text.cards.map((card) => (
          <article className="card" key={card.title}>
            <h2 className="card-title">{card.title}</h2>
            <p>{card.body}</p>
          </article>
        ))}
      </div>

      <form id="formulario" className="card form-card" style={{ marginTop: "1.4rem" }} onSubmit={onSubmit}>
        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
          </label>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="contact-name">
            {text.name}
          </label>
          <input id="contact-name" name="name" autoComplete="name" value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="contact-email">
            {text.email}
          </label>
          <input id="contact-email" name="email" type="email" autoComplete="email" value={email} maxLength={200} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="contact-lang">
            {text.preferred}
          </label>
          <select id="contact-lang" value={preferred} onChange={(event) => setPreferred(event.target.value === "ca" ? "ca" : "es")}>
            <option value="es">{text.preferredEs}</option>
            <option value="ca">{text.preferredCa}</option>
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="contact-topic">
            {text.topic}
          </label>
          <select id="contact-topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
            {text.topics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="contact-message">
            {text.message}
          </label>
          <textarea
            id="contact-message"
            value={message}
            maxLength={4000}
            placeholder={text.messagePlaceholder}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? text.sending : text.send}
          </button>
        </div>
        <p className={status === "ok" ? "form-ok" : "form-err"} role="status">
          {notice}
        </p>
        <p className="form-note">
          {text.privacy} <Link href="/privacidad">Privacidad</Link>
        </p>
      </form>
    </>
  );
}
