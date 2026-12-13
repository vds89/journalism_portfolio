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
    <>
      <div className="wrap"><div className="page-head"><h1>Podcast</h1></div>
      </div>
      {podcasts.length ? podcasts.map((p) => <div key={p.id} className="podcast-band"><div className="wrap"><PodcastRow podcast={p} /></div></div>) : <div className="wrap"><p className="empty">Nessun podcast pubblicato al momento.</p></div>}
    </>
  );
}
