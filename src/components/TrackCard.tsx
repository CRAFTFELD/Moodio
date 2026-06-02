import { ExternalLink, Info } from "lucide-react";
import { Link } from "react-router-dom";
import type { SpotifyTrack } from "../types";
import { formatDuration } from "../utils/format";
import SaveButton from "./SaveButton";

type TrackCardProps = {
  track: SpotifyTrack;
  savedView?: boolean;
};

function TrackCard({ track, savedView = false }: TrackCardProps) {
  return (
    <article className="track-card">
      <Link className="cover-link" to={`/track/${track.id}`} aria-label={`${track.title} 상세 보기`}>
        <img src={track.albumCover} alt={`${track.album} 앨범 커버`} />
      </Link>

      <div className="track-card-body">
        <div>
          <h3>{track.title}</h3>
          <p>{track.artist}</p>
        </div>

        <dl className="track-meta">
          <div>
            <dt>앨범</dt>
            <dd>{track.album}</dd>
          </div>
          <div>
            <dt>길이</dt>
            <dd>{formatDuration(track.durationMs)}</dd>
          </div>
        </dl>

        <div className="card-actions">
          <Link className="icon-text-button" to={`/track/${track.id}`}>
            <Info size={17} aria-hidden="true" />
            상세
          </Link>
          <a className="icon-text-button" href={track.spotifyUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={17} aria-hidden="true" />
            곡 열기
          </a>
          <SaveButton track={track} mode={savedView ? "remove" : "toggle"} />
        </div>
      </div>
    </article>
  );
}

export default TrackCard;
