import type { PublicArticle } from "@/lib/types";
import { formatDateShort } from "@/lib/format";

/**
 * Scheda articolo. Il clic principale (titolo, area estesa dell'intera scheda) porta alla testata
 * se esiste l'URL originale; il PDF è un link secondario separato, mai annidato.
 */
export function ArticleCard({ article }: { article: PublicArticle }) {
  const a = article;
  const date = formatDateShort(a.publishedOn);
  return (
    <article className="card">
      <div className="thumb">
        {a.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.imageUrl} alt={a.imageAlt} loading="lazy" width={640} height={360} />
        ) : (
          <span aria-hidden="true">{a.outlet || "Articolo"}</span>
        )}
      </div>
      <div className="body">
        {a.topic && <span className="topic">{a.topic}</span>}
        <h3>
          <a href={a.href} {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {a.title}
            {a.external && <span className="sr-only"> (sito della testata, nuova scheda)</span>}
          </a>
        </h3>
        <p className="meta">
          {[a.outlet, date].filter(Boolean).join(" · ")}
        </p>
        {a.summary && <p className="summary">{a.summary}</p>}
        {a.imageUrl && a.imageCredit && <p className="credit">Immagine: {a.imageCredit}</p>}
        {(a.paywalled || a.pdfUrl) && (
          <div className="extras">
            {a.paywalled && <span className="badge">Articolo a pagamento</span>}
            {a.pdfUrl && (
              <a href={a.pdfUrl} target="_blank" rel="noopener noreferrer">
                Leggi il PDF<span className="sr-only"> di «{a.title}» (si apre in una nuova scheda)</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

