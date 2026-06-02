import { Send } from "lucide-react";

type PromptInputProps = {
  value: string;
  isLoading: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

function PromptInput({ value, isLoading, onChange, onSubmit }: PromptInputProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (value.trim() && !isLoading) {
        onSubmit();
      }
    }
  }

  return (
    <form className="prompt-form" onSubmit={handleSubmit}>
      <label htmlFor="moodPrompt">상황과 기분</label>
      <textarea
        id="moodPrompt"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="예: 새벽에 코딩하면서 들을 차분하지만 졸리지 않은 노래"
        rows={6}
      />
      <button className="button primary-button" type="submit" disabled={!value.trim() || isLoading}>
        추천 만들기
        <Send size={18} aria-hidden="true" />
      </button>
    </form>
  );
}

export default PromptInput;
