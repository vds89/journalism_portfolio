import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { PodcastRow } from "@/components/PodcastBlock";
import { getFeaturedArticles, getPodcasts, getProfile, getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, featured, podcasts, projects] = await Promise.all([
    getProfile(), getFeaturedArticles(), getPodcasts(), getProjects(),
  ]);
  return (
    <>
      <section className="hero" aria-labelledby="titolo-home">
        <div className="wrap">
          <h1 id="titolo-home">Ilaria Ferrari</h1>
          <p className="lead">Giornalista e divulgatrice</p>
          {profile.bioShort && <p>{profile.bioShort}</p>}
          {profile.services.length > 0 && (
            <ul className="chips" aria-label="Servizi">
              {profile.services.map((s) => <li key={s}>{s}</li>)}
            </ul>
          )}
          {profile.areas.length > 0 && <p className="hint">Ambiti: {profile.areas.join(" · ")}</p>}
          <Link href="/contatti" className="btn">Contattami</Link>{" "}
          <Link href="/chi-sono" className="btn secondary">Chi sono</Link>
        </div>
      </section>

      <section className="block" aria-labelledby="in-evidenza">
        <div className="wrap">
          <div className="section-head">
            <h2 id="in-evidenza">Articoli in evidenza</h2>
            <Link href="/articoli">Tutti gli articoli →</Link>
          </div>
          {featured.length > 0 ? (
            <ul className="grid">
              {featured.map((a) => <li key={a.id}><ArticleCard article={a} /></li>)}
            </ul>
          ) : (
            <p className="empty">Gli articoli in evidenza saranno presto disponibili. Nel frattempo puoi consultare <Link href="/articoli">l’archivio</Link>.</p>
          )}
        </div>
      </section>

      <section className="block tint" aria-labelledby="podcast">
        <div className="wrap">
          <div className="section-head">
            <h2 id="podcast">Podcast</h2>
            <Link href="/podcast">Tutti i podcast →</Link>
          </div>
          {podcasts.length > 0 ? podcasts.map((p) => <PodcastRow key={p.id} podcast={p} />) : <p className="empty">Nessun podcast pubblicato al momento.</p>}
        </div>
      </section>

      <section id="altri-progetti" className="block" aria-labelledby="progetti">
        <div className="wrap">
          <div className="section-head"><h2 id="progetti">Altri progetti</h2></div>
          {projects.length > 0 ? (
            <ul className="grid">
              {projects.map((p) => (
                <li key={p.id} className="card">
                  {p.imageUrl && (
                    <div className="thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.imageUrl} alt={p.imageAlt} loading="lazy" width={640} height={360} />
                    </div>
                  )}
                  <div className="body">
                    {p.kind && <span className="topic">{p.kind}</span>}
                    <h3>{p.title}</h3>
                    {p.description && <p className="summary">{p.description}</p>}
                    {p.url && (
                      <p className="extras"><a href={p.url} target="_blank" rel="noopener noreferrer">Scopri di più<span className="sr-only"> su {p.title} (nuova scheda)</span></a></p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Nuovi progetti di divulgazione in arrivo.</p>
          )}
        </div>
      </section>

      <section className="block tint-sky" aria-labelledby="chi-contatti">
        <div className="wrap">
          <h2 id="chi-contatti">Chi sono e contatti</h2>
          <p><Link href="/chi-sono">Biografia ed esperienze</Link> · <Link href="/contatti">Scrivimi per una collaborazione</Link></p>
        </div>
      </section>
    </>
  );
}
