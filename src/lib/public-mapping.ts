import type {
  ArticleQuery, ArticlePage, ArticleRow, PodcastRow, ProfileRow, ProjectRow,
  PublicArticle, PublicPodcast, PublicProfile, PublicProject,
} from "./types";
import { PAGE_SIZE } from "./types";

const version = (iso: string) => new Date(iso).getTime();

export function mediaUrl(kind: "article" | "podcast" | "project" | "profile" | "hero", id: string, updatedAt: string) {
  return `/media/${kind}/${id}?v=${version(updatedAt)}`;
}

export function isPubliclyVisible(a: ArticleRow) {
  return a.status === "published";
}

/** Converte una riga DB in vista pubblica applicando le regole di autorizzazione. */
export function toPublicArticle(a: ArticleRow): PublicArticle {
  const rights = a.rights_confirmed;
  const external = Boolean(a.original_url);
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    outlet: a.outlet,
    topic: a.topic,
    summary: a.summary,
    publishedOn: a.published_on,
    originalUrl: a.original_url,
    paywalled: a.paywalled,
    imageUrl: rights && a.image_path ? mediaUrl("article", a.id, a.updated_at) : null,
    imageAlt: a.image_alt,
    imageCredit: a.image_credit,
    pdfUrl: rights && a.pdf_path && a.pdf_visible ? `/files/article/${a.id}` : null,
    bodyText: rights && a.body_text ? a.body_text : null,
    href: external ? (a.original_url as string) : `/articoli/${a.slug}`,
    external,
  };
}

export const toPublicPodcast = (p: PodcastRow): PublicPodcast => ({
  id: p.id,
  title: p.title,
  description: p.description,
  youtubeUrl: p.youtube_url,
  spotifyUrl: p.spotify_url,
  imageUrl: p.image_path ? mediaUrl("podcast", p.id, p.updated_at) : null,
  imageAlt: p.image_alt,
});

export const toPublicProject = (p: ProjectRow): PublicProject => ({
  id: p.id,
  title: p.title,
  kind: p.kind,
  description: p.description,
  url: p.url,
  imageUrl: p.image_path ? mediaUrl("project", p.id, p.updated_at) : null,
  imageAlt: p.image_alt,
});

const lines = (s: string) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

export const toPublicProfile = (p: ProfileRow): PublicProfile => ({
  headline: p.headline,
  bioShort: p.bio_short,
  bioLong: p.bio_long,
  areas: lines(p.areas),
  services: lines(p.services),
  publicEmail: p.public_email,
  linkedinUrl: p.linkedin_url,
  instagramUrl: p.instagram_url,
  portraitUrl: p.portrait_path ? mediaUrl("profile", "1", p.updated_at) : null,
  portraitAlt: p.portrait_alt,
  showProjects: p.show_projects !== false,
  heroUrl: p.hero_image_path ? mediaUrl("hero", "1", p.updated_at) : null,
});

export function normalizeQuery(q: ArticleQuery) {
  return {
    q: (q.q ?? "").trim().slice(0, 100),
    outlet: (q.outlet ?? "").trim().slice(0, 120),
    sort: q.sort === "oldest" || q.sort === "title" ? q.sort : ("recent" as const),
    page: Number.isFinite(q.page) && (q.page as number) >= 1 ? Math.floor(q.page as number) : 1,
  };
}

/** Filtra/ordina/pagina una lista in memoria (usato dai dati dimostrativi e nei test). */
export function queryArticlesInMemory(rows: ArticleRow[], query: ArticleQuery): ArticlePage {
  const n = normalizeQuery(query);
  const needle = n.q.toLocaleLowerCase("it");
  let list = rows.filter(isPubliclyVisible);
  if (needle) list = list.filter((a) => a.title.toLocaleLowerCase("it").includes(needle));
  if (n.outlet) list = list.filter((a) => a.outlet === n.outlet);
  const byDate = (a: ArticleRow, b: ArticleRow) => (b.published_on ?? "").localeCompare(a.published_on ?? "");
  list = [...list].sort((a, b) =>
    n.sort === "title" ? a.title.localeCompare(b.title, "it")
    : n.sort === "oldest" ? -byDate(a, b)
    : byDate(a, b));
  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(n.page, pageCount);
  return {
    items: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toPublicArticle),
    total, page, pageCount, pageSize: PAGE_SIZE,
  };
}
