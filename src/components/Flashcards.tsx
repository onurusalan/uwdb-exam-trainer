import { useMemo, useState } from 'react';
import type { Topic } from '../types/topic';
import { generateFlashcards, type FlashcardType } from '../utils/quiz';
import { getFlashcardState, setFlashcardKnown, useProgress } from '../utils/progress';

interface FlashcardsProps {
  topic: Topic;
}

const TYPE_LABEL: Record<FlashcardType, string> = {
  vocabulary: 'Vocabulary',
  golden_sentence: 'Golden Sentence',
  memory_box: 'Memory Box',
};

export default function Flashcards({ topic }: FlashcardsProps) {
  const cards = useMemo(() => generateFlashcards(topic), [topic]);
  const progress = useProgress();
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  if (cards.length === 0) {
    return <p className="text-sm text-gray-500 italic">No flashcards available for this topic yet.</p>;
  }

  const card = cards[index];
  const state = getFlashcardState(card.id);
  const knownCount = cards.filter((c) => progress.flashcards[c.id]?.known).length;

  function goTo(nextIndex: number) {
    setIndex((nextIndex + cards.length) % cards.length);
    setShowAnswer(false);
  }

  function mark(known: boolean) {
    setFlashcardKnown(card.id, known, topic.id);
    goTo(index + 1);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <span>{knownCount} known</span>
      </div>

      <div className="border border-gray-200 rounded-xl bg-white p-6 min-h-[160px] flex flex-col justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">{TYPE_LABEL[card.type]}</p>
          <p className="text-lg font-medium text-gray-900 whitespace-pre-line">{card.front}</p>
          {showAnswer && (
            <p className="mt-4 text-gray-700 whitespace-pre-line border-t border-gray-100 pt-4">{card.back}</p>
          )}
        </div>
        {state && (
          <p className={`text-xs mt-4 ${state.known ? 'text-green-600' : 'text-red-500'}`}>
            Marked as {state.known ? 'known' : 'not known'}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {!showAnswer ? (
          <button
            onClick={() => setShowAnswer(true)}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
          >
            Show Answer
          </button>
        ) : (
          <>
            <button
              onClick={() => mark(true)}
              className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700"
            >
              Mark as Known
            </button>
            <button
              onClick={() => mark(false)}
              className="px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600"
            >
              Mark as Not Known
            </button>
          </>
        )}
        <button
          onClick={() => goTo(index - 1)}
          className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Previous
        </button>
        <button
          onClick={() => goTo(index + 1)}
          className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Skip
        </button>
      </div>
    </div>
  );
}
