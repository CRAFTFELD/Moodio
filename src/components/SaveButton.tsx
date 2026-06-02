import { Check, Heart, Trash2 } from "lucide-react";
import { useMoodio } from "../context/MoodioContext";
import type { SpotifyTrack } from "../types";

type SaveButtonProps = {
  track: SpotifyTrack;
  mode?: "toggle" | "remove";
};

function SaveButton({ track, mode = "toggle" }: SaveButtonProps) {
  const { isSaved, saveTrack, removeTrack } = useMoodio();
  const saved = isSaved(track.id);

  if (mode === "remove") {
    return (
      <button className="icon-text-button danger-button" type="button" onClick={() => removeTrack(track.id)}>
        <Trash2 size={17} aria-hidden="true" />
        삭제
      </button>
    );
  }

  return (
    <button
      className={`icon-text-button ${saved ? "saved-button" : ""}`}
      type="button"
      onClick={() => (saved ? removeTrack(track.id) : saveTrack(track))}
    >
      {saved ? <Check size={17} aria-hidden="true" /> : <Heart size={17} aria-hidden="true" />}
      {saved ? "저장됨" : "저장"}
    </button>
  );
}

export default SaveButton;
