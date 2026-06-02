type MoodTagListProps = {
  tags: string[];
};

function MoodTagList({ tags }: MoodTagListProps) {
  return (
    <ul className="tag-list">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  );
}

export default MoodTagList;
