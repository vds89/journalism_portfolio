import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArticleCard } from "@/components/ArticleCard";
import { toPublicArticle } from "@/lib/public-mapping";
import type { ArticleRow } from "@/lib/types";

const base: ArticleRow = {
  id: "11111111-1111-4111-8111-111111111111", slug: "prova", title: "Titolo di prova", outlet: "Testata", topic: "Tema",
  summary: "", body_text: "", original_url: "https://testata.example/articolo", paywalled: false, published_on: "2024-03-12",
  status: "published", image_path: null, image_alt: "", image_credit: "", pdf_path: null, pdf_visible: false,
  rights_confirmed: true, featured_position: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z",
};
const html = (over: Partial<ArticleRow>) => renderToStaticMarkup(<ArticleCard article={toPublicArticle({ ...base, ...over })} />);
const anchors = (h: string) => [...h.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);

describe("T02 schede", () => {
  it("senza PDF: un solo link, verso la testata", () => {
    expect(anchors(html({}))).toEqual(["https://testata.example/articolo"]);
  });

  it("con PDF autorizzato: clic principale invariato e link PDF separato, senza annidamenti", () => {
    const h = html({ pdf_path: "article/x/pdf-1.pdf", pdf_visible: true });
    expect(anchors(h)).toEqual(["https://testata.example/articolo", `/files/article/${base.id}`]);
    expect(h).toContain("Leggi il PDF");
    expect(/<a\s[^>]*>(?:(?!<\/a>)[\s\S])*<a\s/.test(h)).toBe(false);
  });

  it("PDF caricato ma non pubblicato o senza autorizzazione: nessun pulsante", () => {
    expect(html({ pdf_path: "p.pdf", pdf_visible: false })).not.toContain("Leggi il PDF");
    expect(html({ pdf_path: "p.pdf", pdf_visible: true, rights_confirmed: false })).not.toContain("Leggi il PDF");
  });

  it("articolo a pagamento senza PDF: segnalato, clic invariato", () => {
    const h = html({ paywalled: true });
    expect(h).toContain("Articolo a pagamento");
    expect(anchors(h)).toEqual(["https://testata.example/articolo"]);
  });

  it("senza URL: pagina interna", () => {
    expect(anchors(html({ original_url: null, body_text: "Testo" }))).toEqual(["/articoli/prova"]);
  });

  it("senza autorizzazione non espone immagine né testo", () => {
    const a = toPublicArticle({ ...base, rights_confirmed: false, image_path: "i.jpg", body_text: "Testo", original_url: null });
    expect(a.imageUrl).toBeNull();
    expect(a.bodyText).toBeNull();
  });
});

