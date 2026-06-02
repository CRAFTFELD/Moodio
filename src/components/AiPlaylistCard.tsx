import { Search } from "lucide-react";
import type { MoodAnalysis } from "../types";
import MoodTagList from "./MoodTagList";

type AiPlaylistCardProps = {
  analysis: MoodAnalysis;
};

function AiPlaylistCard({ analysis }: AiPlaylistCardProps) {
  return (
    <article className="ai-card">
      <div className="ai-card-text">
        <p className="section-kicker">Playlist Concept</p>
        <h2>{analysis.title}</h2>
        <p>{analysis.description}</p>
      </div>

      <div className="ai-card-meta">
        <MoodTagList tags={analysis.moodTags} />

        <div className="keyword-panel">
          <Search size={18} aria-hidden="true" />
          <span>{analysis.searchKeywords.join(" · ")}</span>
        </div>
      </div>
    </article>
  );
}

export default AiPlaylistCard;
