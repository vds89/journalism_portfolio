import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { Pagination } from "@/components/Pagination";
import { listArticles, listOutlets } from "@/lib/content";
import type { ArticleSort } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Articoli",
  description: "Archivio degli articoli di Ilaria Ferrari: cerca per titolo, filtra per testata, ordina.",
  alternates: { canonical: "/articoli" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ArchivePage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q);
  const outlet = one(sp.testata);
  const sort = (["recent", "oldest", "title"].includes(one(sp.ordine)) ? one(sp.ordine) : "recent") as ArticleSort;
  const [result, outlets] = await Promise.all([
    listArticles({ q, outlet, sort, page: Number(one(sp.pagina)) || 1 }),
    listOutlets(),
  ]);

  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (outlet) params.set("testata", outlet);
    if (sort !== "recent") params.set("ordine", sort);
    if (p > 1) params.set("pagina", String(p));
    const s = params.toString();
    return s ? `/articoli?${s}` : "/articoli";
  };
  const filtered = Boolean(q || outlet);

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Articoli</h1>
        <p>{result.total} {result.total === 1 ? "articolo" : "articoli"}{filtered ? " trovati" : ""}.</p>
      </div>

      <form className="filters" method="get" action="/articoli" role="search" aria-label="Cerca negli articoli">
        <div>
          <label htmlFor="q">Cerca per titolo</label>
          <input id="q" name="q" type="search" defaultValue={q} maxLength={100} />
        </div>
        <div>
          <label htmlFor="testata">Testata</label>
          <select id="testata" name="testata" defaultValue={outlet}>
            <option value="">Tutte le testate</option>
            {outlets.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ordine">Ordina per</label>
          <select id="ordine" name="ordine" defaultValue={sort}>
            <option value="recent">Più recenti</option>
            <option value="oldest">Meno recenti</option>
            <option value="title">Titolo (A–Z)</option>
          </select>
        </div>
        <div>
          <button type="submit" className="btn">Applica</button>
        </div>
      </form>

      {result.items.length > 0 ? (
        <ul className="grid">
          {result.items.map((a) => <li key={a.id}><ArticleCard article={a} /></li>)}
        </ul>
      ) : (
        <p className="empty" role="status">
          {filtered ? <>Nessun articolo corrisponde alla ricerca. <Link href="/articoli">Azzera i filtri</Link>.</> : "Nessun articolo pubblicato al momento."}
        </p>
      )}
      <Pagination page={result.page} pageCount={result.pageCount} hrefFor={hrefFor} />
    </div>
  );
}
