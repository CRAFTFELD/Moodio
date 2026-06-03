import { ArrowLeft, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SaveButton from "../components/SaveButton";
import { useMoodio } from "../context/MoodioContext";
import { fetchSpotifyTrackById } from "../services/spotifyApi";
import type { SpotifyTrack } from "../types";
import { formatDuration } from "../utils/format";

function TrackDetail() {
  const { id } = useParams();
  const { findTrackById } = useMoodio();
  const track = id ? findTrackById(id) : undefined;
  const [latestTrack, setLatestTrack] = useState<SpotifyTrack | null>(null);

  useEffect(() => {
    setLatestTrack(null);

    if (!track?.id || typeof track.popularity === "number") {
      return;
    }

    let cancelled = false;

    fetchSpotifyTrackById(track.id)
      .then((updatedTrack) => {
        if (!cancelled) {
          setLatestTrack(updatedTrack);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLatestTrack(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [track?.id, track?.popularity]);

  if (!track) {
    return (
      <section className="page-section empty-state">
        <p className="section-kicker">Track Detail</p>
        <h1>곡 정보를 찾을 수 없습니다</h1>
        <Link to="/result" className="button primary-button">
          결과로 돌아가기
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
      </section>
    );
  }

  const displayTrack = latestTrack ?? track;
  const popularityLabel = typeof displayTrack.popularity === "number" ? `${displayTrack.popularity} / 100` : "정보 없음";

  return (
    <section className="page-section track-detail-layout">
      <Link to="/result" className="icon-text-button back-link">
        <ArrowLeft size={17} aria-hidden="true" />
        결과로 돌아가기
      </Link>

      <div className="track-detail">
        <img src={displayTrack.albumCover} alt={`${displayTrack.album} 앨범 커버`} />

        <div className="track-detail-copy">
          <p className="section-kicker">Track Detail</p>
          <h1>{displayTrack.title}</h1>
          <p className="detail-artist">{displayTrack.artist}</p>

          <dl className="detail-list">
            <div>
              <dt>앨범명</dt>
              <dd>{displayTrack.album}</dd>
            </div>
            <div>
              <dt>발매일</dt>
              <dd>{displayTrack.releaseDate}</dd>
            </div>
            <div>
              <dt>인기도</dt>
              <dd>{popularityLabel}</dd>
            </div>
            <div>
              <dt>재생 시간</dt>
              <dd>{formatDuration(displayTrack.durationMs)}</dd>
            </div>
          </dl>

          <div className="detail-actions">
            <a className="button primary-button" href={displayTrack.spotifyUrl} target="_blank" rel="noreferrer">
              Spotify에서 열기
              <ExternalLink size={18} aria-hidden="true" />
            </a>
            <SaveButton track={displayTrack} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default TrackDetail;
