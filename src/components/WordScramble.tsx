import { useMemo, useState } from 'react';
import type { Topic } from '../types/topic';
import { generateScrambleRounds, type ScrambleTile } from '../utils/game';
import { recordScrambleResult, useProgress } from '../utils/progress';

interface WordScrambleProps {
  topic: Topic;
}

type RoundStatus = 'playing' | 'correct' | 'incorrect' | 'revealed';

export default function WordScramble({ topic }: WordScrambleProps) {
  const [gameKey, setGameKey] = useState(0);
  const rounds = useMemo(() => generateScrambleRounds(topic), [topic, gameKey]);
  const [index, setIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [roundStatus, setRoundStatus] = useState<RoundStatus>('playing');
  const [finished, setFinished] = useState(false);
  const progress = useProgress();
  const best = progress.scrambleResults[topic.id];

  if (rounds.length === 0) {
    return <p className="text-sm text-gray-500 italic">Not enough vocabulary yet for a scramble round.</p>;
  }

  if (finished) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4 space-y-2">
        <p className="font-medium text-green-800">
          You scored {score} / {rounds.length}.
        </p>
        {best && (
          <p className="text-sm text-green-700">
            Best: {best.bestScore} / {best.totalRounds}
          </p>
        )}
        <button
          onClick={playAgain}
          className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
        >
          Play Again
        </button>
      </div>
    );
  }

  const round = rounds[index];
  const targetLetters = round.term.toUpperCase().replace(/[^A-Z]/g, '').split('');
  const availableTiles = round.tiles.filter((t) => !selectedIds.includes(t.id));
  const selectedLetters = selectedIds.map((id) => round.tiles.find((t) => t.id === id)?.letter ?? '');

  function selectTile(tile: ScrambleTile) {
    if (roundStatus !== 'playing') return;
    if (selectedIds.length >= targetLetters.length) return;

    const next = [...selectedIds, tile.id];
    setSelectedIds(next);

    if (next.length === targetLetters.length) {
      const guess = next.map((id) => round.tiles.find((t) => t.id === id)?.letter ?? '').join('');
      if (guess === targetLetters.join('')) {
        setRoundStatus('correct');
        setScore((s) => s + 1);
      } else {
        setRoundStatus('incorrect');
      }
    }
  }

  function clearSelection() {
    if (roundStatus === 'correct' || roundStatus === 'revealed') return;
    setSelectedIds([]);
    setRoundStatus('playing');
  }

  function reveal() {
    setRoundStatus('revealed');
  }

  function nextRound() {
    if (index + 1 >= rounds.length) {
      recordScrambleResult(topic.id, score, rounds.length);
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelectedIds([]);
    setRoundStatus('playing');
  }

  function playAgain() {
    setGameKey((k) => k + 1);
    setIndex(0);
    setSelectedIds([]);
    setScore(0);
    setRoundStatus('playing');
    setFinished(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
        <span>
          Word {index + 1} of {rounds.length}
        </span>
        <span>Score: {score}</span>
        {best && (
          <span className="text-gray-400">
            Best: {best.bestScore} / {best.totalRounds}
          </span>
        )}
      </div>

      <div className="border border-gray-200 rounded-xl bg-white p-6 space-y-4">
        <p className="text-sm text-gray-500">{round.definition}</p>

        <div className="flex flex-wrap gap-2">
          {targetLetters.map((_, i) => (
            <div
              key={i}
              className={`w-9 h-9 rounded border flex items-center justify-center text-sm font-medium ${
                roundStatus === 'correct'
                  ? 'border-green-400 bg-green-50 text-green-800'
                  : roundStatus === 'incorrect'
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-gray-300 bg-gray-50 text-gray-900'
              }`}
            >
              {selectedLetters[i] ?? ''}
            </div>
          ))}
        </div>

        {roundStatus === 'revealed' && (
          <p className="text-sm text-gray-700">
            Answer: <span className="font-medium">{round.term}</span>
          </p>
        )}
        {roundStatus === 'incorrect' && <p className="text-sm text-red-600">Not quite — try again.</p>}

        <div className="flex flex-wrap gap-2">
          {availableTiles.map((tile) => (
            <button
              key={tile.id}
              onClick={() => selectTile(tile)}
              disabled={roundStatus !== 'playing'}
              className="w-9 h-9 rounded border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-900 disabled:opacity-40"
            >
              {tile.letter}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(roundStatus === 'playing' || roundStatus === 'incorrect') && selectedIds.length > 0 && (
          <button
            onClick={clearSelection}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {roundStatus === 'incorrect' ? 'Try Again' : 'Clear'}
          </button>
        )}
        {(roundStatus === 'playing' || roundStatus === 'incorrect') && (
          <button
            onClick={reveal}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Reveal Answer
          </button>
        )}
        {(roundStatus === 'correct' || roundStatus === 'revealed') && (
          <button
            onClick={nextRound}
            className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700"
          >
            {index + 1 >= rounds.length ? 'Finish' : 'Next Word'}
          </button>
        )}
      </div>
    </div>
  );
}
