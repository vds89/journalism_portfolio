"use client";

import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { confirmUpload, removeAsset, requestUpload, type UploadKind } from "@/app/admin/actions";
import { ALLOWED, checkUploadRequest, type UploadField } from "@/lib/uploads";

interface Props {
  kind: UploadKind;
  id: string;
  field: UploadField;
  label: string;
  /** Anteprima per le immagini (URL del sito), o link di consultazione per i PDF. */
  currentUrl: string | null;
  hasFile: boolean;
}

export function Uploader({ kind, id, field, label, currentUrl, hasFile }: Props) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const inputId = `file-${kind}-${field}`;

  async function upload() {
    const file = input.current?.files?.[0];
    if (!file) return setMsg({ ok: false, text: "Scegli prima un file." });
    const problem = checkUploadRequest(field, file.type, file.size);
    if (problem) return setMsg({ ok: false, text: problem });
    setBusy(true);
    setMsg(null);
    try {
      const req = await requestUpload({ kind, id, field, contentType: file.type, size: file.size });
      if (!req.ok) return setMsg({ ok: false, text: req.error });
      const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const up = await supabase.storage.from("media").uploadToSignedUrl(req.path, req.token, file, { contentType: file.type });
      if (up.error) {
        return setMsg({ ok: false, text: "Caricamento non riuscito. Se hai raggiunto la quota di spazio del piano gratuito, libera spazio o riprova più tardi." });
      }
      const done = await confirmUpload({ kind, id, field, path: req.path });
      if (!done.ok) return setMsg({ ok: false, text: done.error });
      if (input.current) input.current.value = "";
      setMsg({ ok: true, text: "File caricato." });
      router.refresh();
    } catch {
      setMsg({ ok: false, text: "Errore di rete: il file non è stato caricato." });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Rimuovere il file? L’operazione è definitiva.")) return;
    setBusy(true);
    const r = await removeAsset({ kind, id, field });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    setMsg({ ok: true, text: "File rimosso." });
    router.refresh();
  }

  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      {hasFile && field === "image" && currentUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="preview-img" src={currentUrl} alt="Anteprima dell’immagine caricata" />
      )}
      {hasFile && field === "pdf" && currentUrl && (
        <p><a href={currentUrl} target="_blank" rel="noopener noreferrer">Apri il PDF caricato</a></p>
      )}
      {!hasFile && <p className="hint">Nessun file caricato.</p>}
      <input id={inputId} ref={input} type="file" accept={ALLOWED[field].types.join(",")} aria-describedby={`${inputId}-hint`} />
      <p id={`${inputId}-hint`} className="hint">{ALLOWED[field].label}. {hasFile ? "Caricando un nuovo file, quello attuale viene sostituito." : ""}</p>
      <div className="row-actions">
        <button type="button" className="btn small" onClick={upload} disabled={busy}>{busy ? "Attendi…" : hasFile ? "Sostituisci" : "Carica"}</button>
        {hasFile && <button type="button" className="btn small danger" onClick={remove} disabled={busy}>Rimuovi</button>}
      </div>
      <div role="status" aria-live="polite">
        {msg && <p className={`alert ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>}
      </div>
    </div>
  );
}
