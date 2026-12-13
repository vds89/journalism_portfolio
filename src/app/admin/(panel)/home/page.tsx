import { Flash, type FlashParams } from "@/components/Flash";
import { adminListArticles } from "@/lib/admin-data";
import { HOME_FEATURED_MAX } from "@/lib/types";
import { featureArticle, moveFeatured, unfeatureArticle } from "../../actions";

export default async function HomeAdmin({ searchParams }: { searchParams: FlashParams }) {
  const articles = await adminListArticles();
  const featured = articles.filter((a) => a.featured_position !== null).sort((a, b) => (a.featured_position as number) - (b.featured_position as number));
  const available = articles.filter((a) => a.status === "published" && a.featured_position === null);
  return (
    <>
      <h1>Articoli in evidenza nella Home</h1>
      <Flash searchParams={searchParams} />
      <p>Puoi scegliere fino a {HOME_FEATURED_MAX} articoli pubblicati e deciderne l’ordine. Ora: {featured.length} di {HOME_FEATURED_MAX}. Un articolo ritirato esce automaticamente dalla Home.</p>
      <div className="panel">
        <h2>In Home</h2>
        {featured.length === 0 ? <p className="hint">Nessun articolo selezionato: in Home non compare nessuna scheda.</p> : (
          <ol>
            {featured.map((a, i) => (
              <li key={a.id} style={{ marginBottom: ".6rem" }}>
                <strong>{a.title}</strong> <span className="hint">{a.outlet}</span>
                <div className="row-actions">
                  <form action={moveFeatured}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="up" /><button className="btn small secondary" type="submit" disabled={i === 0}>Sposta su</button></form>
                  <form action={moveFeatured}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="down" /><button className="btn small secondary" type="submit" disabled={i === featured.length - 1}>Sposta giù</button></form>
                  <form action={unfeatureArticle}><input type="hidden" name="id" value={a.id} /><button className="btn small danger" type="submit">Togli dalla Home</button></form>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="panel">
        <h2>Articoli pubblicati disponibili</h2>
        {available.length === 0 ? <p className="hint">Nessun altro articolo pubblicato.</p> : (
          <ul>
            {available.map((a) => (
              <li key={a.id} style={{ marginBottom: ".6rem" }}>
                {a.title} <span className="hint">{a.outlet}</span>
                <form action={featureArticle} style={{ display: "inline", marginLeft: ".5rem" }}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className="btn small" type="submit" disabled={featured.length >= HOME_FEATURED_MAX}>Aggiungi alla Home</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
