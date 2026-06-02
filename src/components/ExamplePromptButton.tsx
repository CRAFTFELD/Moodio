import { Wand2 } from "lucide-react";

type ExamplePromptButtonProps = {
  label: string;
  prompt: string;
  onSelect: (prompt: string) => void;
};

function ExamplePromptButton({ label, prompt, onSelect }: ExamplePromptButtonProps) {
  return (
    <button className="example-button" type="button" onClick={() => onSelect(prompt)}>
      <Wand2 size={16} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export default ExamplePromptButton;
