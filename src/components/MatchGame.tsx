import { useEffect, useMemo, useRef, useState } from 'react';
import type { Topic } from '../types/topic';
import { generateGameCards, type GameCard } from '../utils/game';
import { recordGameResult, useProgress } from '../utils/progress';

interface MatchGameProps {
  topic: Topic;
}

const MISMATCH_DELAY_MS = 700;

export default function MatchGame({ topic }: MatchGameProps) {
  const [deckKey, setDeckKey] = useState(0);
  const cards = useMemo(() => generateGameCards(topic), [topic, deckKey]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const progress = useProgress();
  const lockRef = useRef(false);

  const totalPairs = cards.length / 2;
  const best = progress.gameResults[topic.id];

  useEffect(() => {
    if (!startedAt || finished) return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => clearInterval(interval);
  }, [startedAt, finished]);

  if (cards.length === 0) {
    return <p className="text-sm text-gray-500 italic">No vocabulary available yet to build a match game.</p>;
  }

  function resetGame() {
    setDeckKey((key) => key + 1);
    setFlippedIds([]);
    setMatchedPairIds(new Set());
    setMoves(0);
    setElapsedSeconds(0);
    setStartedAt(null);
    setFinished(false);
    lockRef.current = false;
  }

  function handleCardClick(card: GameCard) {
    if (finished || lockRef.current) return;
    if (flippedIds.includes(card.id) || matchedPairIds.has(card.pairId)) return;

    if (!startedAt) setStartedAt(Date.now());

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    lockRef.current = true;
    setMoves((m) => m + 1);

    const [firstId, secondId] = nextFlipped;
    const first = cards.find((c) => c.id === firstId);
    const second = cards.find((c) => c.id === secondId);
    const isMatch = !!first && !!second && first.pairId === second.pairId;

    if (isMatch && first) {
      const updatedMatches = new Set(matchedPairIds);
      updatedMatches.add(first.pairId);
      setMatchedPairIds(updatedMatches);
      setFlippedIds([]);
      lockRef.current = false;

      if (updatedMatches.size === totalPairs) {
        const finalTime = startedAt ? Math.floor((Date.now() - startedAt) / 1000) : elapsedSeconds;
        setElapsedSeconds(finalTime);
        setFinished(true);
        recordGameResult(topic.id, moves + 1, finalTime);
      }
    } else {
      setTimeout(() => {
        setFlippedIds([]);
        lockRef.current = false;
      }, MISMATCH_DELAY_MS);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
        <span>
          Matches: {matchedPairIds.size} / {totalPairs}
        </span>
        <span>Moves: {moves}</span>
        <span>Time: {elapsedSeconds}s</span>
        {best && (
          <span className="text-gray-400">
            Best: {best.bestMoves} moves &middot; {best.bestTimeSeconds}s
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cards.map((card) => {
          const isMatched = matchedPairIds.has(card.pairId);
          const isFlipped = isMatched || flippedIds.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(card)}
              disabled={isFlipped}
              className={`min-h-[88px] rounded-lg border p-2 text-xs sm:text-sm flex items-center justify-center text-center transition-colors ${
                isMatched
                  ? 'border-green-400 bg-green-50 text-green-800'
                  : isFlipped
                    ? 'border-blue-400 bg-blue-50 text-blue-900'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-300'
              }`}
            >
              {isFlipped ? card.text : '?'}
            </button>
          );
        })}
      </div>

      {finished ? (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 space-y-2">
          <p className="font-medium text-green-800">
            Solved in {moves} moves and {elapsedSeconds} seconds.
          </p>
          <button
            onClick={resetGame}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
          >
            Play Again
          </button>
        </div>
      ) : (
        <button
          onClick={resetGame}
          className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Reshuffle
        </button>
      )}
    </div>
  );
}
