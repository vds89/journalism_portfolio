import Link from "next/link";
import { Flash, type FlashParams } from "@/components/Flash";
import { adminListArticles } from "@/lib/admin-data";
import { formatDate } from "@/lib/format";
import { deleteArticle, setArticleStatus } from "../../actions";

const LABEL = { draft: "Bozza", published: "Pubblicato", withdrawn: "Ritirato" } as const;

export default async function ArticlesAdmin({ searchParams }: { searchParams: FlashParams }) {
  const articles = await adminListArticles();
  return (
    <>
      <div className="section-head">
        <h1>Articoli</h1>
        <Link className="btn" href="/admin/articoli/nuovo">Nuovo articolo</Link>
      </div>
      <Flash searchParams={searchParams} />
      {articles.length === 0 ? <p className="empty">Nessun articolo. Creane uno nuovo: resta in bozza finché non lo pubblichi.</p> : (
        <div className="table-scroll">
          <table className="list">
            <caption className="sr-only">Elenco articoli</caption>
            <thead><tr><th scope="col">Titolo</th><th scope="col">Testata</th><th scope="col">Data</th><th scope="col">Stato</th><th scope="col">Azioni</th></tr></thead>
            <tbody>
              {articles.map((a) => (
                <tr key={a.id}>
                  <td><Link href={`/admin/articoli/${a.id}`}>{a.title}</Link>{a.featured_position && <span className="badge" style={{ marginLeft: ".5rem" }}>Home #{a.featured_position}</span>}</td>
                  <td>{a.outlet}</td>
                  <td>{formatDate(a.published_on)}</td>
                  <td><span className={`status ${a.status}`}>{LABEL[a.status]}</span></td>
                  <td>
                    <div className="row-actions">
                      <Link className="btn small secondary" href={`/admin/articoli/${a.id}`}>Modifica</Link>
                      {a.status !== "published" && (
                        <form action={setArticleStatus}>
                          <input type="hidden" name="id" value={a.id} /><input type="hidden" name="to" value="published" /><input type="hidden" name="back" value="list" />
                          <button className="btn small" type="submit">{a.status === "withdrawn" ? "Ripristina" : "Pubblica"}</button>
                        </form>
                      )}
                      {a.status === "published" && (
                        <form action={setArticleStatus}>
                          <input type="hidden" name="id" value={a.id} /><input type="hidden" name="to" value="withdrawn" /><input type="hidden" name="back" value="list" />
                          <button className="btn small secondary" type="submit">Ritira</button>
                        </form>
                      )}
                      {a.status !== "published" && (
                        <form action={deleteArticle}>
                          <input type="hidden" name="id" value={a.id} />
                          <button className="btn small danger" type="submit">Elimina</button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
