import type { Metadata } from "next";
import { PodcastRow } from "@/components/PodcastBlock";
import { getPodcasts } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Podcast",
  description: "I podcast di Ilaria Ferrari, con link diretti a YouTube e Spotify.",
  alternates: { canonical: "/podcast" },
};

export default async function PodcastPage() {
  const podcasts = await getPodcasts();
  return (
    <div className="wrap">
      <div className="page-head"><h1>Podcast</h1></div>
      {podcasts.length ? podcasts.map((p) => <PodcastRow key={p.id} podcast={p} />) : <p className="empty">Nessun podcast pubblicato al momento.</p>}
    </div>
  );
}
