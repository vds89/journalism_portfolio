import "server-only";
import { isDemo, isSupabaseConfigured } from "./config";
import { demoArticles, demoPodcasts, demoProfile, demoProjects } from "./demo-data";
import {
  normalizeQuery, queryArticlesInMemory, toPublicArticle, toPublicPodcast, toPublicProfile, toPublicProject,
} from "./public-mapping";
import { admin } from "./supabase-admin";
import type {
  ArticlePage, ArticleQuery, ArticleRow, PodcastRow, ProfileRow, ProjectRow,
  PublicArticle, PublicPodcast, PublicProfile, PublicProject,
} from "./types";
import { HOME_FEATURED_MAX, PAGE_SIZE } from "./types";

const emptyProfile: ProfileRow = { ...demoProfile, bio_short: "", bio_long: "", areas: "", updated_at: new Date(0).toISOString() };

function mode(): "demo" | "db" | "empty" {
  if (isDemo()) return "demo";
  return isSupabaseConfigured() ? "db" : "empty";
}

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

export async function getFeaturedArticles(): Promise<PublicArticle[]> {
  const m = mode();
  if (m === "empty") return [];
  const rows: ArticleRow[] =
    m === "demo"
      ? demoArticles()
      : must(await admin().from("articles").select("*").eq("status", "published")
          .not("featured_position", "is", null).order("featured_position").limit(HOME_FEATURED_MAX));
  return rows
    .filter((a) => a.status === "published" && a.featured_position !== null)
    .sort((a, b) => (a.featured_position as number) - (b.featured_position as number))
    .slice(0, HOME_FEATURED_MAX)
    .map(toPublicArticle);
}

export async function listArticles(query: ArticleQuery): Promise<ArticlePage> {
  const m = mode();
  if (m === "empty") return { items: [], total: 0, page: 1, pageCount: 1, pageSize: PAGE_SIZE };
  if (m === "demo") return queryArticlesInMemory(demoArticles(), query);

  const n = normalizeQuery(query);
  const build = (from: number, to: number) => {
    let req = admin().from("articles").select("*", { count: "exact" }).eq("status", "published");
    if (n.q) req = req.ilike("title", `%${escapeLike(n.q)}%`);
    if (n.outlet) req = req.eq("outlet", n.outlet);
    req =
      n.sort === "title" ? req.order("title", { ascending: true })
      : n.sort === "oldest" ? req.order("published_on", { ascending: true, nullsFirst: false }).order("title")
      : req.order("published_on", { ascending: false, nullsFirst: false }).order("title");
    return req.range(from, to);
  };
  let page = n.page;
  let res = await build((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const total = res.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > pageCount) {
    page = pageCount;
    res = await build((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  }
  const rows = must<ArticleRow[]>(res);
  return { items: rows.map(toPublicArticle), total, page, pageCount, pageSize: PAGE_SIZE };
}

export async function listOutlets(): Promise<string[]> {
  const m = mode();
  if (m === "empty") return [];
  const rows: { outlet: string; status?: string }[] =
    m === "demo" ? demoArticles() : must(await admin().from("articles").select("outlet").eq("status", "published"));
  const published = m === "demo" ? rows.filter((r) => r.status === "published") : rows;
  return [...new Set(published.map((r) => r.outlet).filter(Boolean))].sort((a, b) => a.localeCompare(b, "it"));
}

export async function getArticleBySlug(slug: string): Promise<PublicArticle | null> {
  const m = mode();
  if (m === "empty") return null;
  const row: ArticleRow | null | undefined =
    m === "demo"
      ? demoArticles().find((a) => a.slug === slug)
      : must(await admin().from("articles").select("*").eq("slug", slug).maybeSingle());
  if (!row || row.status !== "published") return null;
  return toPublicArticle(row);
}

/** Pagine interne: solo i contenuti senza URL originale. */
export async function listInternalArticleSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  const m = mode();
  if (m === "empty") return [];
  const rows: ArticleRow[] =
    m === "demo" ? demoArticles() : must(await admin().from("articles").select("*").eq("status", "published").is("original_url", null));
  return rows.filter((r) => r.status === "published" && !r.original_url).map((r) => ({ slug: r.slug, updatedAt: r.updated_at }));
}

export async function getPodcasts(): Promise<PublicPodcast[]> {
  const m = mode();
  if (m === "empty") return [];
  const rows: PodcastRow[] =
    m === "demo" ? demoPodcasts : must(await admin().from("podcasts").select("*").eq("published", true).order("position").order("created_at"));
  return rows.filter((p) => p.published).map(toPublicPodcast);
}

export async function getProjects(): Promise<PublicProject[]> {
  const m = mode();
  if (m === "empty") return [];
  const rows: ProjectRow[] =
    m === "demo" ? demoProjects : must(await admin().from("projects").select("*").eq("published", true).order("position").order("created_at"));
  return rows.filter((p) => p.published).map(toPublicProject);
}

export async function getProfile(): Promise<PublicProfile> {
  const m = mode();
  if (m === "empty") return toPublicProfile(emptyProfile);
  const row: ProfileRow =
    m === "demo" ? demoProfile : must(await admin().from("profile").select("*").eq("id", 1).single());
  return toPublicProfile(row);
}
