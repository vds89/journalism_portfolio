import type { PublicPodcast } from "@/lib/types";
import { ArrowRight, PlayIcon, SpotifyIcon, YouTubeIcon } from "./Icons";

const NEW_TAB = <span className="sr-only"> (nuova scheda)</span>;

export function PodcastRow({ podcast: p, moreHref }: { podcast: PublicPodcast; moreHref?: string }) {
  const listen = p.spotifyUrl ?? p.youtubeUrl;
  const cover = (
    <>
      {p.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.imageUrl} alt={p.imageAlt} loading="lazy" />
      ) : (
        <span aria-hidden="true">Podcast</span>
      )}
      {listen && (
        <span className="play" aria-hidden="true">
          <span className="play-disc"><PlayIcon /></span>
        </span>
      )}
    </>
  );
  return (
    <div className="feature-row">
      {listen ? (
        <a className="cover" href={listen} target="_blank" rel="noopener noreferrer" aria-label={`Ascolta «${p.title}» (nuova scheda)`}>{cover}</a>
      ) : (
        <div className="cover">{cover}</div>
      )}
      <div>
        <h3>{p.title}</h3>
        {p.description && <p>{p.description}</p>}
        <div className="link-row">
          {p.youtubeUrl && <a className="icon-link" href={p.youtubeUrl} target="_blank" rel="noopener noreferrer"><YouTubeIcon /><span className="sr-only">Ascolta su YouTube</span>{NEW_TAB}</a>}
          {p.spotifyUrl && <a className="icon-link" href={p.spotifyUrl} target="_blank" rel="noopener noreferrer"><SpotifyIcon /><span className="sr-only">Ascolta su Spotify</span>{NEW_TAB}</a>}
        </div>
      </div>
      {moreHref && <a className="arrow-link more" href={moreHref}>Ascolta il podcast <ArrowRight /></a>}
    </div>
  );
}
