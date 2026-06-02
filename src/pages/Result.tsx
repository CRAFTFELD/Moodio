import { ArrowRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import AiPlaylistCard from "../components/AiPlaylistCard";
import LoadingSpinner from "../components/LoadingSpinner";
import PlaylistCard from "../components/PlaylistCard";
import TrackCard from "../components/TrackCard";
import { useMoodio } from "../context/MoodioContext";

function Result() {
  const { isLoading, recommendation } = useMoodio();

  if (isLoading) {
    return (
      <section className="page-section">
        <LoadingSpinner />
      </section>
    );
  }

  if (!recommendation) {
    return (
      <section className="page-section empty-state">
        <p className="section-kicker">Result</p>
        <h1>아직 생성된 추천이 없습니다</h1>
        <Link to="/maker" className="button primary-button">
          만들러 가기
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <section className="page-section result-layout">
      <div className="page-heading result-heading">
        <div>
          <p className="section-kicker">Result</p>
          <h1>{recommendation.analysis.title}</h1>
          <p className="prompt-quote">"{recommendation.prompt}"</p>
        </div>
        <Link to="/maker" className="button ghost-button">
          다시 만들기
          <RotateCcw size={18} aria-hidden="true" />
        </Link>
      </div>

      <AiPlaylistCard analysis={recommendation.analysis} />

      <div className="section-heading">
        <p className="section-kicker">Recommended Tracks</p>
        <h2>추천 곡</h2>
      </div>
      {recommendation.tracks.length === 0 ? (
        <div className="empty-section">
          <p>Spotify에서 조건에 맞는 곡을 찾지 못했습니다.</p>
        </div>
      ) : (
        <div className="track-grid">
          {recommendation.tracks.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>
      )}

      <div className="section-heading">
        <p className="section-kicker">Spotify Playlists</p>
        <h2>추천 플레이리스트</h2>
      </div>
      {recommendation.playlists.length === 0 ? (
        <div className="empty-section">
          <p>Spotify에서 조건에 맞는 플레이리스트를 찾지 못했습니다.</p>
        </div>
      ) : (
        <div className="playlist-grid">
          {recommendation.playlists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Result;
