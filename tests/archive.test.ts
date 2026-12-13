import { describe, expect, it } from "vitest";
import { demoArticles } from "@/lib/demo-data";
import { queryArticlesInMemory } from "@/lib/public-mapping";
import { HOME_FEATURED_MAX, PAGE_SIZE } from "@/lib/types";

const rows = demoArticles();
const published = rows.filter((r) => r.status === "published");

describe("T02 archivio", () => {
  it("ha più articoli di una pagina e non mostra le bozze", () => {
    expect(published.length).toBeGreaterThan(PAGE_SIZE * 2);
    const p1 = queryArticlesInMemory(rows, {});
    expect(p1.total).toBe(published.length);
    expect(p1.items).toHaveLength(PAGE_SIZE);
    expect(p1.items.every((a) => !a.title.includes("numero 23"))).toBe(true);
  });

  it("pagina oltre la prima senza duplicati né perdite", () => {
    const first = queryArticlesInMemory(rows, { page: 1 });
    const seen = new Set<string>();
    for (let p = 1; p <= first.pageCount; p++) {
      queryArticlesInMemory(rows, { page: p }).items.forEach((a) => seen.add(a.id));
    }
    expect(first.pageCount).toBeGreaterThanOrEqual(3);
    expect(seen.size).toBe(published.length);
    expect(queryArticlesInMemory(rows, { page: 2 }).page).toBe(2);
    expect(queryArticlesInMemory(rows, { page: 999 }).page).toBe(first.pageCount);
  });

  it("cerca per titolo senza distinguere maiuscole", () => {
    const r = queryArticlesInMemory(rows, { q: "NUMERO 12" });
    expect(r.total).toBe(1);
    expect(r.items[0].title).toContain("12");
    expect(queryArticlesInMemory(rows, { q: "inesistente" }).total).toBe(0);
  });

  it("filtra per testata", () => {
    const r = queryArticlesInMemory(rows, { outlet: "Testata Demo A" });
    expect(r.total).toBeGreaterThan(0);
    expect(r.total).toBeLessThan(published.length);
  });

  it("ordina per data e per titolo", () => {
    const all = (sort: "recent" | "oldest" | "title") => {
      const out = [];
      const pc = queryArticlesInMemory(rows, { sort }).pageCount;
      for (let p = 1; p <= pc; p++) out.push(...queryArticlesInMemory(rows, { sort, page: p }).items);
      return out;
    };
    const recent = all("recent").map((a) => a.publishedOn ?? "");
    expect([...recent].sort().reverse()).toEqual(recent);
    const oldest = all("oldest").map((a) => a.publishedOn ?? "");
    expect([...oldest].sort()).toEqual(oldest);
    const titles = all("title").map((a) => a.title);
    expect([...titles].sort((a, b) => a.localeCompare(b, "it"))).toEqual(titles);
  });
});

describe("T01 Home", () => {
  it("i dati di prova non superano il limite di sei in evidenza", () => {
    const featured = rows.filter((r) => r.status === "published" && r.featured_position !== null);
    expect(featured.length).toBeLessThanOrEqual(HOME_FEATURED_MAX);
  });
});
