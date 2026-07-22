interface GoldenSentencesProps {
  sentences: string[];
}

export default function GoldenSentences({ sentences }: GoldenSentencesProps) {
  if (sentences.length === 0) return null;

  return (
    <ul className="space-y-2">
      {sentences.map((sentence, index) => (
        <li key={index} className="border-l-4 border-blue-400 bg-blue-50 px-4 py-2 text-gray-800 rounded-r">
          {sentence}
        </li>
      ))}
    </ul>
  );
}
