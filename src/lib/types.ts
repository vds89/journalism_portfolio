export type ArticleStatus = "draft" | "published" | "withdrawn";

export interface ArticleRow {
  id: string;
  slug: string;
  title: string;
  outlet: string;
  topic: string;
  summary: string;
  body_text: string;
  original_url: string | null;
  paywalled: boolean;
  published_on: string | null;
  status: ArticleStatus;
  image_path: string | null;
  image_alt: string;
  image_credit: string;
  pdf_path: string | null;
  pdf_visible: boolean;
  rights_confirmed: boolean;
  featured_position: number | null;
  created_at: string;
  updated_at: string;
}

export interface PodcastRow {
  id: string;
  title: string;
  description: string;
  youtube_url: string | null;
  spotify_url: string | null;
  image_path: string | null;
  image_alt: string;
  position: number;
  published: boolean;
  updated_at: string;
}

export interface ProjectRow {
  id: string;
  title: string;
  kind: string;
  description: string;
  url: string | null;
  image_path: string | null;
  image_alt: string;
  position: number;
  published: boolean;
  updated_at: string;
}

export interface ProfileRow {
  id: 1;
  headline: string;
  bio_short: string;
  bio_long: string;
  areas: string;
  services: string;
  public_email: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  portrait_path: string | null;
  portrait_alt: string;
  hero_image_path?: string | null;
  show_projects?: boolean;
  updated_at: string;
}

/** Vista pubblica di un articolo: nessun percorso di storage, solo URL del sito. */
export interface PublicArticle {
  id: string;
  slug: string;
  title: string;
  outlet: string;
  topic: string;
  summary: string;
  publishedOn: string | null;
  originalUrl: string | null;
  paywalled: boolean;
  imageUrl: string | null;
  imageAlt: string;
  imageCredit: string;
  pdfUrl: string | null;
  bodyText: string | null;
  /** Destinazione del clic principale: testata se c'è l'URL, altrimenti pagina interna. */
  href: string;
  external: boolean;
}

export interface PublicPodcast {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string | null;
  spotifyUrl: string | null;
  imageUrl: string | null;
  imageAlt: string;
}

export interface PublicProject {
  id: string;
  title: string;
  kind: string;
  description: string;
  url: string | null;
  imageUrl: string | null;
  imageAlt: string;
}

export interface PublicProfile {
  headline: string;
  bioShort: string;
  bioLong: string;
  areas: string[];
  services: string[];
  publicEmail: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  portraitUrl: string | null;
  portraitAlt: string;
  heroUrl: string | null;
  showProjects: boolean;
}

export type ArticleSort = "recent" | "oldest" | "title";

export interface ArticleQuery {
  q?: string;
  outlet?: string;
  sort?: ArticleSort;
  page?: number;
}

export interface ArticlePage {
  items: PublicArticle[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
}

export const PAGE_SIZE = 9;
export const HOME_FEATURED_MAX = 6;
export const PDF_MAX_BYTES = 10 * 1024 * 1024;
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
