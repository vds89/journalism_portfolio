import "server-only";
import { admin } from "./supabase-admin";
import type { ArticleRow, PodcastRow, ProfileRow, ProjectRow } from "./types";

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export const adminListArticles = async () =>
  must<ArticleRow[]>(await admin().from("articles").select("*").order("updated_at", { ascending: false }));

export const adminGetArticle = async (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ? must<ArticleRow | null>(await admin().from("articles").select("*").eq("id", id).maybeSingle())
    : null;

export const adminListPodcasts = async () =>
  must<PodcastRow[]>(await admin().from("podcasts").select("*").order("position").order("created_at"));

export const adminListProjects = async () =>
  must<ProjectRow[]>(await admin().from("projects").select("*").order("position").order("created_at"));

export const adminGetProfile = async () =>
  must<ProfileRow>(await admin().from("profile").select("*").eq("id", 1).single());

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export const adminGetPodcast = async (id: string) =>
  isUuid(id) ? must<PodcastRow | null>(await admin().from("podcasts").select("*").eq("id", id).maybeSingle()) : null;

export const adminGetProject = async (id: string) =>
  isUuid(id) ? must<ProjectRow | null>(await admin().from("projects").select("*").eq("id", id).maybeSingle()) : null;

