import { ExternalLink, ListMusic } from "lucide-react";
import type { SpotifyPlaylist } from "../types";

type PlaylistCardProps = {
  playlist: SpotifyPlaylist;
};

function PlaylistCard({ playlist }: PlaylistCardProps) {
  return (
    <article className="playlist-card">
      <a
        className="playlist-cover"
        href={playlist.spotifyUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`${playlist.name} Spotify 플레이리스트 열기`}
      >
        <img src={playlist.imageUrl} alt={`${playlist.name} 플레이리스트 커버`} />
      </a>
      <div className="playlist-card-body">
        <p className="section-kicker">{playlist.owner}</p>
        <h3>{playlist.name}</h3>
        <p>{playlist.description}</p>
        <div className="playlist-footer">
          {playlist.trackCount !== null && (
            <span>
              <ListMusic size={16} aria-hidden="true" />
              {playlist.trackCount}곡
            </span>
          )}
          <a className="icon-text-button playlist-open-button" href={playlist.spotifyUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={17} aria-hidden="true" />
            플레이리스트 열기
          </a>
        </div>
      </div>
    </article>
  );
}

export default PlaylistCard;
