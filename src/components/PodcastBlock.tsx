import type { PublicPodcast } from "@/lib/types";

export function PodcastRow({ podcast: p }: { podcast: PublicPodcast }) {
  return (
    <div className="feature-row">
      <div className="cover">
        {p.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.imageUrl} alt={p.imageAlt} loading="lazy" />
        ) : (
          <span aria-hidden="true">Podcast</span>
        )}
      </div>
      <div>
        <h3>{p.title}</h3>
        {p.description && <p>{p.description}</p>}
        <div className="link-row">
          {p.youtubeUrl && <a className="btn secondary small" href={p.youtubeUrl} target="_blank" rel="noopener noreferrer">Ascolta su YouTube<span className="sr-only"> (nuova scheda)</span></a>}
          {p.spotifyUrl && <a className="btn secondary small" href={p.spotifyUrl} target="_blank" rel="noopener noreferrer">Ascolta su Spotify<span className="sr-only"> (nuova scheda)</span></a>}
        </div>
      </div>
    </div>
  );
}
