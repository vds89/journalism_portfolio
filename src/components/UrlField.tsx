"use client";

import { useState } from "react";
import { fetchMetadata } from "@/app/admin/actions";

const fill = (id: string, value: string) => {
  const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
  if (el && !el.value.trim() && value) el.value = value;
};

export function UrlField({ defaultValue }: { defaultValue: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function suggest() {
    const url = (document.getElementById("original_url") as HTMLInputElement).value.trim();
    if (!url) return setMsg({ ok: false, text: "Inserisci prima l’URL." });
    setBusy(true);
    const r = await fetchMetadata(url);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    fill("title", r.data.title);
    fill("outlet", r.data.outlet);
    fill("summary", r.data.summary);
    fill("published_on", r.data.publishedOn);
    setMsg({ ok: true, text: "Campi vuoti compilati con i dati trovati: controllali e correggili." });
  }

  return (
    <div className="field">
      <label htmlFor="original_url">URL dell’articolo sulla testata</label>
      <input id="original_url" name="original_url" type="url" defaultValue={defaultValue} placeholder="https://" />
      <p className="hint">Se presente, il clic sulla scheda apre sempre questa pagina. Senza URL serve il testo dell’articolo.</p>
      <button type="button" className="btn small secondary" onClick={suggest} disabled={busy}>
        {busy ? "Lettura…" : "Compila i campi vuoti dall’URL"}
      </button>
      <div role="status" aria-live="polite">{msg && <p className={`alert ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>}</div>
    </div>
  );
}
