import { ArrowRight, Headphones, Music2 } from "lucide-react";
import { Link } from "react-router-dom";

const heroImage =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80";

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-copy">
        <p className="eyebrow">
          <Music2 size={16} aria-hidden="true" />
          Mood-based playlist finder
        </p>
        <h1>
          <span>Moodio</span>
          <span>Music for the moment.</span>
        </h1>
        <p className="hero-lead">
          지금의 상황과 기분을 한 문장으로 적으면, 어울리는 곡과 플레이리스트를 정돈해서 보여줍니다.
        </p>
        <div className="hero-actions">
          <Link to="/maker" className="button primary-button">
            시작하기
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/saved" className="button ghost-button">
            저장곡 보기
            <Headphones size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="hero-media" aria-label="Music studio mood">
        <img src={heroImage} alt="음악 작업 공간과 헤드폰" />
        <div className="hero-media-caption">
          <span>Prompt sample</span>
          <strong>퇴근길에 지친 마음을 달래줄 감성적인 노래</strong>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
