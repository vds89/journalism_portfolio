import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, type FlashParams } from "@/components/Flash";
import { Uploader } from "@/components/Uploader";
import { adminGetPodcast } from "@/lib/admin-data";
import { mediaUrl } from "@/lib/public-mapping";
import { savePodcast } from "../../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: FlashParams };

export default async function PodcastEditor({ params, searchParams }: Props) {
  const { id } = await params;
  const isNew = id === "nuovo";
  const p = isNew ? null : await adminGetPodcast(id);
  if (!isNew && !p) notFound();
  return (
    <>
      <p><Link href="/admin/podcast">← Podcast</Link></p>
      <h1>{isNew ? "Nuovo podcast" : p?.title}</h1>
      <Flash searchParams={searchParams} />
      <form action={savePodcast} className="panel">
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <div className="field"><label htmlFor="title">Titolo</label><input id="title" name="title" type="text" required maxLength={200} defaultValue={p?.title ?? ""} /></div>
        <div className="field"><label htmlFor="description">Descrizione breve</label><textarea id="description" name="description" maxLength={1500} defaultValue={p?.description ?? ""} /></div>
        <div className="two">
          <div className="field"><label htmlFor="youtube_url">Link YouTube</label><input id="youtube_url" name="youtube_url" type="url" defaultValue={p?.youtube_url ?? ""} /></div>
          <div className="field"><label htmlFor="spotify_url">Link Spotify</label><input id="spotify_url" name="spotify_url" type="url" defaultValue={p?.spotify_url ?? ""} /></div>
        </div>
        <div className="two">
          <div className="field"><label htmlFor="image_alt">Testo alternativo della copertina</label><input id="image_alt" name="image_alt" type="text" maxLength={300} defaultValue={p?.image_alt ?? ""} /></div>
          <div className="field"><label htmlFor="position">Posizione (0 = prima)</label><input id="position" name="position" type="number" min={0} max={9999} defaultValue={p?.position ?? 0} /></div>
        </div>
        <div className="field check"><input id="published" name="published" type="checkbox" defaultChecked={p?.published ?? false} /><label htmlFor="published">Pubblicato (visibile nel sito)</label></div>
        <button className="btn" type="submit">{isNew ? "Crea podcast" : "Salva"}</button>
      </form>
      {p && (
        <div className="panel">
          <h2>Copertina</h2>
          <Uploader kind="podcast" id={p.id} field="image" label="Immagine di copertina" hasFile={Boolean(p.image_path)} currentUrl={mediaUrl("podcast", p.id, p.updated_at)} />
        </div>
      )}
    </>
  );
}
