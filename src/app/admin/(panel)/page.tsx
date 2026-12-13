import Link from "next/link";
import { Flash, type FlashParams } from "@/components/Flash";
import { adminListArticles, adminListPodcasts, adminListProjects } from "@/lib/admin-data";

export default async function AdminHome({ searchParams }: { searchParams: FlashParams }) {
  const [articles, podcasts, projects] = await Promise.all([adminListArticles(), adminListPodcasts(), adminListProjects()]);
  const count = (s: string) => articles.filter((a) => a.status === s).length;
  const featured = articles.filter((a) => a.featured_position !== null).length;
  return (
    <>
      <h1>Riepilogo</h1>
      <Flash searchParams={searchParams} />
      <div className="two">
        <div className="panel">
          <h2>Articoli</h2>
          <p>{count("published")} pubblicati · {count("draft")} bozze · {count("withdrawn")} ritirati</p>
          <p>In Home: {featured} di 6</p>
          <p><Link className="btn small" href="/admin/articoli/nuovo">Nuovo articolo</Link> <Link className="btn small secondary" href="/admin/articoli">Gestisci</Link></p>
        </div>
        <div className="panel">
          <h2>Podcast e progetti</h2>
          <p>{podcasts.length} podcast · {projects.length} progetti</p>
          <p><Link className="btn small secondary" href="/admin/podcast">Podcast</Link> <Link className="btn small secondary" href="/admin/progetti">Progetti</Link></p>
        </div>
      </div>
      <div className="panel">
        <h2>Profilo e contatti</h2>
        <p>Biografia, servizi e recapiti pubblici.</p>
        <p><Link className="btn small secondary" href="/admin/profilo">Modifica profilo</Link></p>
      </div>
      <p className="hint">Guida completa: docs/GUIDA_ILARIA.md nel progetto.</p>
    </>
  );
}
