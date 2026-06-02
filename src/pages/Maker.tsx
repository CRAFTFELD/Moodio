import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import ExamplePromptButton from "../components/ExamplePromptButton";
import LoadingSpinner from "../components/LoadingSpinner";
import PromptInput from "../components/PromptInput";
import { useMoodio } from "../context/MoodioContext";
import { examplePrompts } from "../data/examplePrompts";

function Maker() {
  const [prompt, setPrompt] = useState(examplePrompts[0].prompt);
  const navigate = useNavigate();
  const { createRecommendation, errorMessage, isLoading } = useMoodio();

  async function handleSubmit() {
    if (!prompt.trim() || isLoading) {
      return;
    }

    const success = await createRecommendation(prompt.trim());

    if (success) {
      navigate("/result");
    }
  }

  return (
    <section className="page-section maker-layout">
      <div className="page-heading">
        <p className="section-kicker">Playlist Maker</p>
        <h1>듣고 싶은 순간을 적어주세요</h1>
        <p>예시는 바로 입력창에 반영됩니다.</p>
      </div>

      <div className="maker-grid">
        <div className="maker-panel">
          <PromptInput value={prompt} isLoading={isLoading} onChange={setPrompt} onSubmit={handleSubmit} />
          <ErrorMessage message={errorMessage} />
          {isLoading && <LoadingSpinner />}
        </div>

        <aside className="example-panel">
          <h2>예시 프롬프트</h2>
          <div className="example-list">
            {examplePrompts.map((item) => (
              <ExamplePromptButton
                key={item.label}
                label={item.label}
                prompt={item.prompt}
                onSelect={setPrompt}
              />
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Maker;
