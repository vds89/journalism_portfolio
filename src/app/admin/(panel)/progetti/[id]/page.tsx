import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, type FlashParams } from "@/components/Flash";
import { Uploader } from "@/components/Uploader";
import { adminGetProject } from "@/lib/admin-data";
import { mediaUrl } from "@/lib/public-mapping";
import { saveProject } from "../../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: FlashParams };

export default async function ProjectEditor({ params, searchParams }: Props) {
  const { id } = await params;
  const isNew = id === "nuovo";
  const p = isNew ? null : await adminGetProject(id);
  if (!isNew && !p) notFound();
  return (
    <>
      <p><Link href="/admin/progetti">← Progetti</Link></p>
      <h1>{isNew ? "Nuovo progetto" : p?.title}</h1>
      <Flash searchParams={searchParams} />
      <form action={saveProject} className="panel">
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <div className="field"><label htmlFor="title">Titolo</label><input id="title" name="title" type="text" required maxLength={200} defaultValue={p?.title ?? ""} /></div>
        <div className="two">
          <div className="field"><label htmlFor="kind">Tipologia (es. rassegna, presentazione)</label><input id="kind" name="kind" type="text" maxLength={80} defaultValue={p?.kind ?? ""} /></div>
          <div className="field"><label htmlFor="position">Posizione (0 = prima)</label><input id="position" name="position" type="number" min={0} max={9999} defaultValue={p?.position ?? 0} /></div>
        </div>
        <div className="field"><label htmlFor="description">Descrizione breve</label><textarea id="description" name="description" maxLength={1500} defaultValue={p?.description ?? ""} /></div>
        <div className="two">
          <div className="field"><label htmlFor="url">Link (facoltativo)</label><input id="url" name="url" type="url" defaultValue={p?.url ?? ""} /></div>
          <div className="field"><label htmlFor="image_alt">Testo alternativo dell’immagine</label><input id="image_alt" name="image_alt" type="text" maxLength={300} defaultValue={p?.image_alt ?? ""} /></div>
        </div>
        <div className="field check"><input id="published" name="published" type="checkbox" defaultChecked={p?.published ?? false} /><label htmlFor="published">Pubblicato (visibile nel sito)</label></div>
        <button className="btn" type="submit">{isNew ? "Crea progetto" : "Salva"}</button>
      </form>
      {p && (
        <div className="panel">
          <h2>Immagine</h2>
          <Uploader kind="project" id={p.id} field="image" label="Immagine (facoltativa)" hasFile={Boolean(p.image_path)} currentUrl={mediaUrl("project", p.id, p.updated_at)} />
        </div>
      )}
    </>
  );
}
