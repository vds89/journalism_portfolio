"use client";

import Script from "next/script";
import { useState } from "react";
import { submitContact, type ContactResult } from "@/lib/contact";

const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
const captchaRequired = process.env.NEXT_PUBLIC_WEB3FORMS_HCAPTCHA !== "false";

export function ContactForm({ fallbackEmail }: { fallbackEmail: string | null }) {
  const [state, setState] = useState<"idle" | "sending">("idle");
  const [result, setResult] = useState<ContactResult | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setState("sending");
    const r = await submitContact(
      {
        name: String(fd.get("name") ?? ""),
        email: String(fd.get("email") ?? ""),
        message: String(fd.get("message") ?? ""),
        botcheck: String(fd.get("botcheck") ?? ""),
        captcha: String(fd.get("h-captcha-response") ?? ""),
      },
      { accessKey, captchaRequired },
    );
    setResult(r);
    setState("idle");
    if (r.ok) form.reset();
    else if (r.kind === "captcha") (window as unknown as { hcaptcha?: { reset(): void } }).hcaptcha?.reset();
  }

  const fields = result && !result.ok ? result.fields ?? {} : {};
  const configured = Boolean(accessKey);

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby="esito-invio">
      {captchaRequired && configured && <Script src="https://web3forms.com/client/script.js" strategy="lazyOnload" />}
      <div id="esito-invio" role="status" aria-live="polite">
        {result?.ok && <p className="alert ok">Grazie, il messaggio è stato inviato. Riceverai una risposta all’indirizzo indicato.</p>}
        {result && !result.ok && <p className="alert err" role="alert">{result.message}</p>}
        {!configured && (
          <p className="alert info">
            Il modulo non è ancora attivo.{fallbackEmail && <> Puoi scrivere a <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>.</>}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="name">Nome</label>
        <input id="name" name="name" type="text" autoComplete="name" required maxLength={100}
          aria-invalid={Boolean(fields.name)} aria-describedby={fields.name ? "err-name" : undefined} />
        {fields.name && <p id="err-name" className="hint" style={{ color: "var(--danger)" }}>{fields.name}</p>}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={200}
          aria-invalid={Boolean(fields.email)} aria-describedby={fields.email ? "err-email" : undefined} />
        {fields.email && <p id="err-email" className="hint" style={{ color: "var(--danger)" }}>{fields.email}</p>}
      </div>
      <div className="field">
        <label htmlFor="message">Messaggio</label>
        <textarea id="message" name="message" required maxLength={5000}
          aria-invalid={Boolean(fields.message)} aria-describedby={fields.message ? "err-message" : undefined} />
        {fields.message && <p id="err-message" className="hint" style={{ color: "var(--danger)" }}>{fields.message}</p>}
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="botcheck">Non compilare questo campo</label>
        <input id="botcheck" name="botcheck" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {captchaRequired && configured && <div className="field"><div className="h-captcha" data-captcha="true" /></div>}
      <p className="hint">
        Inviando il modulo accetti che il messaggio sia trasmesso tramite il servizio Web3Forms alla casella di Ilaria Ferrari. Leggi l’<a href="/privacy">informativa privacy</a>.
      </p>
      <button className="btn" type="submit" disabled={state === "sending" || !configured}>
        {state === "sending" ? "Invio in corso…" : "Invia messaggio"}
      </button>
    </form>
  );
}
