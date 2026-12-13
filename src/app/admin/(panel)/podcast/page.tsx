import Link from "next/link";
import { Flash, type FlashParams } from "@/components/Flash";
import { adminListPodcasts } from "@/lib/admin-data";
import { deletePodcast } from "../../actions";

export default async function PodcastAdmin({ searchParams }: { searchParams: FlashParams }) {
  const items = await adminListPodcasts();
  return (
    <>
      <div className="section-head"><h1>Podcast</h1><Link className="btn" href="/admin/podcast/nuovo">Nuovo podcast</Link></div>
      <Flash searchParams={searchParams} />
      {items.length === 0 ? <p className="empty">Nessun podcast.</p> : (
        <ul>
          {items.map((p) => (
            <li key={p.id} style={{ marginBottom: ".8rem" }}>
              <Link href={`/admin/podcast/${p.id}`}>{p.title}</Link> <span className={`status ${p.published ? "published" : "draft"}`}>{p.published ? "Pubblicato" : "Bozza"}</span>
              <form action={deletePodcast} style={{ display: "inline", marginLeft: ".5rem" }}><input type="hidden" name="id" value={p.id} /><button className="btn small danger" type="submit">Elimina</button></form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
