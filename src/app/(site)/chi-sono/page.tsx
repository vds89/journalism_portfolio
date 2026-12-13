import type { Metadata } from "next";
import Link from "next/link";
import { getProfile } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Chi sono",
  description: "Biografia di Ilaria Ferrari, giornalista e divulgatrice.",
  alternates: { canonical: "/chi-sono" },
};

export default async function AboutPage() {
  const p = await getProfile();
  const paragraphs = (p.bioLong || p.bioShort).split(/\n{2,}/).filter(Boolean);
  return (
    <div className="wrap">
      <div className="page-head"><h1>Chi sono</h1></div>
      <div className="about">
        {p.portraitUrl && (
          <div className="portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.portraitUrl} alt={p.portraitAlt} />
          </div>
        )}
        <div className="prose" style={p.portraitUrl ? undefined : { gridColumn: "1 / -1", maxWidth: "46rem" }}>
          <p className="lead" style={{ fontFamily: "var(--serif)", fontSize: "1.3rem" }}>{p.headline}</p>
          {paragraphs.length ? paragraphs.map((t, i) => <p key={i}>{t}</p>) : <p>La biografia sarà disponibile a breve.</p>}
          {p.services.length > 0 && (<><h2>Di cosa mi occupo</h2><ul>{p.services.map((s) => <li key={s}>{s}</li>)}</ul></>)}
          {(p.publicEmail || p.linkedinUrl || p.instagramUrl) && (
            <>
              <h2>Recapiti</h2>
              <ul>
                {p.publicEmail && <li><a href={`mailto:${p.publicEmail}`}>{p.publicEmail}</a></li>}
                {p.linkedinUrl && <li><a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn<span className="sr-only"> (nuova scheda)</span></a></li>}
                {p.instagramUrl && <li><a href={p.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram<span className="sr-only"> (nuova scheda)</span></a></li>}
              </ul>
            </>
          )}
          <p><Link className="btn" href="/contatti">Scrivimi</Link></p>
        </div>
      </div>
    </div>
  );
}
