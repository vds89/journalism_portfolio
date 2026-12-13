import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/lib/content";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

/** Pagina interna solo per contenuti senza URL originale. */
async function load(slug: string) {
  const a = await getArticleBySlug(slug);
  return a && !a.originalUrl ? a : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await load((await params).slug);
  if (!a) return { title: "Articolo non trovato", robots: { index: false } };
  return {
    title: a.title,
    description: a.summary || `${a.outlet ? a.outlet + ": " : ""}${a.title}`,
    alternates: { canonical: `/articoli/${a.slug}` },
    openGraph: { title: a.title, type: "article", ...(a.imageUrl ? { images: [a.imageUrl] } : {}) },
  };
}

export default async function ArticlePage({ params }: Props) {
  const a = await load((await params).slug);
  if (!a) notFound();
  return (
    <article className="narrow">
      <div className="page-head">
        {a.topic && <p className="hint">{a.topic}</p>}
        <h1>{a.title}</h1>
        <p className="hint">{[a.outlet, formatDate(a.publishedOn)].filter(Boolean).join(" · ")}</p>
      </div>
      {a.imageUrl && (
        <figure style={{ margin: "0 0 1.5rem" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.imageUrl} alt={a.imageAlt} />
          {a.imageCredit && <figcaption className="hint">Immagine: {a.imageCredit}</figcaption>}
        </figure>
      )}
      {a.summary && <p><strong>{a.summary}</strong></p>}
      {a.bodyText && <div className="prose">{a.bodyText.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>}
      {a.pdfUrl && <p><a href={a.pdfUrl} target="_blank" rel="noopener noreferrer">Leggi il PDF<span className="sr-only"> (nuova scheda)</span></a></p>}
      <p><Link href="/articoli">← Tutti gli articoli</Link></p>
    </article>
  );
}
