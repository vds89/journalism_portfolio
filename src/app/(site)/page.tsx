import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { ArrowRight } from "@/components/Icons";
import { PodcastRow } from "@/components/PodcastBlock";
import { getFeaturedArticles, getPodcasts, getProfile, getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

const DEFAULT_INTRO = "Scrittura giornalistica, podcast e progetti di divulgazione. Raccontare storie per comprendere il mondo.";
const DEFAULT_KINDS = "Divulgazione · Eventi · Progetti culturali";

export default async function HomePage() {
  const [profile, featured, podcasts, projects] = await Promise.all([
    getProfile(), getFeaturedArticles(), getPodcasts(), getProjects(),
  ]);
  const showProjects = profile.showProjects;
  const kinds = [...new Set(projects.map((p) => p.kind).filter(Boolean))].join(" · ") || DEFAULT_KINDS;
  return (
    <>
      <section className="hero" aria-labelledby="titolo-home">
        {profile.heroUrl && (
          <div className="hero-media" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.heroUrl} alt="" fetchPriority="high" />
          </div>
        )}
        <div className="wrap hero-inner">
          <h1 id="titolo-home">Ilaria Ferrari</h1>
          <p className="lead">Giornalista e divulgatrice</p>
          <p className="text">{profile.bioShort || DEFAULT_INTRO}</p>
          {(profile.services.length > 0 || profile.areas.length > 0) && (
            <p className="services">
              {profile.services.length > 0 && <>{profile.services.join(" · ")}</>}
              {profile.services.length > 0 && profile.areas.length > 0 && <br />}
              {profile.areas.length > 0 && <>Ambiti: {profile.areas.join(" · ")}</>}
            </p>
          )}
          <div className="actions">
            <Link href="/chi-sono" className="btn">Scopri di più <ArrowRight /></Link>
            <Link href="/contatti" className="arrow-link">Contattami <ArrowRight /></Link>
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="in-evidenza">
        <div className="wrap">
          <div className="section-head">
            <h2 id="in-evidenza">Articoli in evidenza</h2>
            <Link href="/articoli" className="arrow-link">Vai all’archivio <ArrowRight /></Link>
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

      <section aria-labelledby="podcast">
        <h2 id="podcast" className="sr-only">Podcast</h2>
        {podcasts.length > 0 ? (
          podcasts.map((p, i) => (
            <div key={p.id} className="podcast-band">
              <div className="wrap"><PodcastRow podcast={p} moreHref={i === 0 ? "/podcast" : undefined} /></div>
            </div>
          ))
        ) : (
          <div className="podcast-band"><div className="wrap"><p className="empty">Nessun podcast pubblicato al momento.</p></div></div>
        )}
      </section>

      {showProjects && (
      <section id="altri-progetti" className="block" aria-labelledby="progetti">
        <div className="wrap">
          <div className="projects-head">
            <h2 id="progetti">Altri progetti</h2>
            <p>{kinds}</p>
          </div>
          {projects.length > 0 ? (
            <ul className="grid">
              {projects.map((p) => (
                <li key={p.id}>
                  <article className="card">
                    {p.imageUrl && (
                      <div className="thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.imageUrl} alt={p.imageAlt} loading="lazy" width={640} height={213} />
                      </div>
                    )}
                    <div className="body">
                      {p.kind && <span className="topic">{p.kind}</span>}
                      <h3>{p.title}</h3>
                      {p.description && <p className="summary">{p.description}</p>}
                      {p.url && (
                        <p className="extras"><a className="arrow-link" href={p.url} target="_blank" rel="noopener noreferrer">Scopri di più <ArrowRight /><span className="sr-only"> su {p.title} (nuova scheda)</span></a></p>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Nuovi progetti di divulgazione in arrivo.</p>
          )}
        </div>
      </section>
      )}

      <section className="about-band" aria-labelledby="chi-sono">
        <div className={`wrap${profile.portraitUrl ? "" : " nopic"}`}>
          {profile.portraitUrl && (
            <div className="pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.portraitUrl} alt={profile.portraitAlt} loading="lazy" />
            </div>
          )}
          <div>
            <h2 id="chi-sono">Chi sono</h2>
            <p>Biografia, esperienze professionali e possibilità di collaborazione.</p>
          </div>
          <Link href="/chi-sono" className="arrow-link more">Vai alla pagina <ArrowRight /></Link>
        </div>
      </section>
    </>
  );
}
