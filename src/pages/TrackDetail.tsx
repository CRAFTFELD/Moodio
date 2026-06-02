import { ArrowLeft, Calendar, ExternalLink, Flame, Music2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import SaveButton from "../components/SaveButton";
import { useMoodio } from "../context/MoodioContext";
import { formatDuration } from "../utils/format";

function TrackDetail() {
  const { id } = useParams();
  const { findTrackById } = useMoodio();
  const track = id ? findTrackById(id) : undefined;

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

  return (
    <section className="page-section track-detail-layout">
      <Link to="/result" className="icon-text-button back-link">
        <ArrowLeft size={17} aria-hidden="true" />
        결과로 돌아가기
      </Link>

      <div className="track-detail">
        <img src={track.albumCover} alt={`${track.album} 앨범 커버`} />

        <div className="track-detail-copy">
          <p className="section-kicker">Track Detail</p>
          <h1>{track.title}</h1>
          <p className="detail-artist">{track.artist}</p>

          <dl className="detail-list">
            <div>
              <dt>
                <Music2 size={17} aria-hidden="true" />
                앨범명
              </dt>
              <dd>{track.album}</dd>
            </div>
            <div>
              <dt>
                <Calendar size={17} aria-hidden="true" />
                발매일
              </dt>
              <dd>{track.releaseDate}</dd>
            </div>
            <div>
              <dt>
                <Flame size={17} aria-hidden="true" />
                인기도
              </dt>
              <dd>{track.popularity}</dd>
            </div>
            <div>
              <dt>재생 시간</dt>
              <dd>{formatDuration(track.durationMs)}</dd>
            </div>
          </dl>

          <div className="detail-actions">
            <a className="button primary-button" href={track.spotifyUrl} target="_blank" rel="noreferrer">
              Spotify에서 열기
              <ExternalLink size={18} aria-hidden="true" />
            </a>
            <SaveButton track={track} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default TrackDetail;
