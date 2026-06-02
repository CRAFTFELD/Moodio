import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import TrackCard from "../components/TrackCard";
import { useMoodio } from "../context/MoodioContext";

function Saved() {
  const { savedTracks } = useMoodio();

  return (
    <section className="page-section">
      <div className="page-heading saved-heading">
        <div>
          <p className="section-kicker">Saved</p>
          <h1>저장한 곡</h1>
          <p>{savedTracks.length}곡이 저장되어 있습니다.</p>
        </div>
        <Link to="/maker" className="button primary-button">
          추천 만들기
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>

      {savedTracks.length === 0 ? (
        <div className="empty-state inline-empty">
          <h2>저장한 곡이 없습니다</h2>
          <p>추천 결과에서 마음에 드는 곡을 저장해보세요.</p>
        </div>
      ) : (
        <div className="track-grid">
          {savedTracks.map((track) => (
            <TrackCard key={track.id} track={track} savedView />
          ))}
        </div>
      )}
    </section>
  );
}

export default Saved;
