// DATI DI PROVA: non sono lavori di Ilaria Ferrari. Usati solo con DEMO_DATA=true fuori dalla produzione.
import type { ArticleRow, PodcastRow, ProfileRow, ProjectRow } from "./types";

const outlets = ["Testata Demo A", "Testata Demo B", "Testata Demo C"];
const topics = ["Ambiente", "Salute", "Cultura", "Cronaca"];

export function demoArticles(): ArticleRow[] {
  const rows: ArticleRow[] = [];
  for (let i = 1; i <= 23; i++) {
    const day = String(((i * 3) % 28) + 1).padStart(2, "0");
    const month = String(((i * 5) % 12) + 1).padStart(2, "0");
    const noUrl = i === 4;
    rows.push({
      id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
      slug: `demo-articolo-${i}`,
      title: `[DEMO] Articolo di prova numero ${i}`,
      outlet: outlets[i % 3],
      topic: topics[i % 4],
      summary: i % 2 ? "Sintesi dimostrativa, non attribuibile a Ilaria Ferrari." : "",
      body_text: noUrl ? "Testo dimostrativo per un contenuto senza URL originale.\n\nSecondo paragrafo di prova." : "",
      original_url: noUrl ? null : `https://example.org/demo/${i}`,
      paywalled: i === 2,
      published_on: `${2020 + (i % 5)}-${month}-${day}`,
      status: i === 23 ? "draft" : "published",
      image_path: "demo",
      image_alt: "Immagine di prova",
      image_credit: "",
      pdf_path: i === 1 || i === 4 ? "demo.pdf" : null,
      pdf_visible: i === 1 || i === 4,
      rights_confirmed: true,
      featured_position: i <= 6 ? i : null,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    });
  }
  return rows;
}

export const demoPodcasts: PodcastRow[] = [
  {
    id: "00000000-0000-4000-8000-0000000000a1",
    title: "[DEMO] Podcast di prova",
    description: "Descrizione dimostrativa del podcast.",
    youtube_url: "https://www.youtube.com/",
    spotify_url: "https://open.spotify.com/",
    image_path: "demo", image_alt: "Copertina di prova", position: 1, published: true, updated_at: "2024-01-01T00:00:00Z",
  },
];

export const demoProjects: ProjectRow[] = [
  {
    id: "00000000-0000-4000-8000-0000000000b1",
    title: "[DEMO] Rassegna cinematografica di prova",
    kind: "Rassegna",
    description: "Progetto dimostrativo di divulgazione.",
    url: null, image_path: null, image_alt: "", position: 1, published: true, updated_at: "2024-01-01T00:00:00Z",
  },
];

export const demoProfile: ProfileRow = {
  id: 1,
  headline: "Ilaria Ferrari, giornalista e divulgatrice",
  bio_short: "[DEMO] Biografia breve di prova.",
  bio_long: "[DEMO] Biografia estesa di prova.\n\nSecondo paragrafo.",
  areas: "Ambiente\nSalute\nCultura",
  services: "Scrittura giornalistica\nRealizzazione di podcast\nProgetti di divulgazione, presentazioni di film e rassegne",
  public_email: null, linkedin_url: null, instagram_url: null,
  portrait_path: "demo", portrait_alt: "", hero_image_path: "demo", show_projects: true, updated_at: "2024-01-01T00:00:00Z",
};
