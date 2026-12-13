import Link from "next/link";

export function Pagination({ page, pageCount, hrefFor }: { page: number; pageCount: number; hrefFor: (p: number) => string }) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  return (
    <nav className="pagination" aria-label="Paginazione">
      {page > 1 ? <Link href={hrefFor(page - 1)} rel="prev">← Precedente</Link> : <span className="disabled" aria-hidden="true">← Precedente</span>}
      {pages.map((p) =>
        p === page ? (
          <span key={p} className="cur" aria-current="page"><span className="sr-only">Pagina </span>{p}</span>
        ) : (
          <Link key={p} href={hrefFor(p)}><span className="sr-only">Pagina </span>{p}</Link>
        ),
      )}
      {page < pageCount ? <Link href={hrefFor(page + 1)} rel="next">Successiva →</Link> : <span className="disabled" aria-hidden="true">Successiva →</span>}
    </nav>
  );
}
