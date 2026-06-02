import { ArrowRight, Music, PencilLine, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import HeroSection from "../components/HeroSection";
import { examplePrompts } from "../data/examplePrompts";

const steps = [
  {
    icon: PencilLine,
    title: "상황 입력",
    text: "듣고 싶은 순간과 감정을 자연어로 적습니다.",
  },
  {
    icon: SlidersHorizontal,
    title: "분위기 해석",
    text: "Moodio가 분위기 태그와 Spotify 검색 키워드를 만듭니다.",
  },
  {
    icon: Music,
    title: "음악 추천",
    text: "추천 곡과 플레이리스트를 확인하고 저장합니다.",
  },
];

function Home() {
  return (
    <>
      <HeroSection />

      <section className="content-section">
        <div className="section-heading">
          <p className="section-kicker">Moodio Flow</p>
          <h2>기분에서 플레이리스트까지</h2>
        </div>

        <div className="step-grid">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <article className="step-card" key={step.title}>
                <span className="step-number">0{index + 1}</span>
                <span className="step-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="content-section prompt-preview-band">
        <div className="section-heading">
          <p className="section-kicker">Prompt Ideas</p>
          <h2>이런 문장으로 시작할 수 있어요</h2>
        </div>

        <div className="prompt-preview-list">
          {examplePrompts.slice(0, 3).map((item) => (
            <Link to="/maker" className="prompt-preview" key={item.label}>
              <strong>{item.label}</strong>
              <span>{item.prompt}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export default Home;
