import { describe, expect, it } from "vitest";
import { articleSchema, publishProblem, type Publishable } from "@/lib/validation";
import { slugify } from "@/lib/format";

const ok: Publishable = {
  title: "T", original_url: "https://a.example/x", body_text: "", image_path: null, image_alt: "",
  pdf_path: null, pdf_visible: false, rights_confirmed: false,
};

describe("regole di pubblicazione", () => {
  it("permette di pubblicare un link semplice", () => expect(publishProblem(ok)).toBeNull());
  it("richiede autorizzazione se ci sono materiali", () => {
    expect(publishProblem({ ...ok, pdf_path: "p.pdf" })).toMatch(/autorizzazione/);
    expect(publishProblem({ ...ok, image_path: "i.jpg", image_alt: "x", rights_confirmed: true })).toBeNull();
  });
  it("richiede alt per l’immagine", () => {
    expect(publishProblem({ ...ok, image_path: "i.jpg", rights_confirmed: true })).toMatch(/alternativo/);
  });
  it("senza URL serve il testo", () => {
    expect(publishProblem({ ...ok, original_url: null })).toMatch(/testo/);
    expect(publishProblem({ ...ok, original_url: null, body_text: "x", rights_confirmed: true })).toBeNull();
  });
});

describe("validazione articolo", () => {
  const input = { title: " Titolo ", outlet: "", topic: "", summary: "", body_text: "", original_url: "", published_on: "", image_alt: "", image_credit: "", paywalled: false, rights_confirmed: false, pdf_visible: false };
  it("normalizza i campi vuoti", () => {
    const r = articleSchema.safeParse(input);
    expect(r.success && r.data.original_url).toBeNull();
    expect(r.success && r.data.title).toBe("Titolo");
  });
  it("rifiuta URL non http(s)", () => {
    expect(articleSchema.safeParse({ ...input, original_url: "javascript:alert(1)" }).success).toBe(false);
    expect(articleSchema.safeParse({ ...input, original_url: "https://ok.example" }).success).toBe(true);
  });
  it("rifiuta titolo vuoto e data errata", () => {
    expect(articleSchema.safeParse({ ...input, title: " " }).success).toBe(false);
    expect(articleSchema.safeParse({ ...input, published_on: "12/03/2024" }).success).toBe(false);
  });
});

describe("slug", () => {
  it("toglie accenti e simboli", () => expect(slugify("Città & clima: l’età")).toBe("citta-clima-l-eta"));
});

import { toPublicProfile } from "@/lib/public-mapping";
import { demoProfile } from "@/lib/demo-data";

describe("interruttore «Altri progetti»", () => {
  it("è visibile di default (anche se la colonna non esiste ancora) e si può nascondere", () => {
    expect(toPublicProfile({ ...demoProfile, show_projects: undefined }).showProjects).toBe(true);
    expect(toPublicProfile({ ...demoProfile, show_projects: true }).showProjects).toBe(true);
    expect(toPublicProfile({ ...demoProfile, show_projects: false }).showProjects).toBe(false);
  });
});
