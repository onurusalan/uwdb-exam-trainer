import { useEffect, useRef, useState } from 'react';
import type { Topic } from '../types/topic';
import { generateSpeedPrompt, type SpeedPrompt } from '../utils/game';
import { recordSpeedRoundResult, useProgress } from '../utils/progress';

interface SpeedRoundProps {
  topic: Topic;
}

const ROUND_SECONDS = 45;
const MAX_LIVES = 3;

type Status = 'idle' | 'playing' | 'finished';

export default function SpeedRound({ topic }: SpeedRoundProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [prompt, setPrompt] = useState<SpeedPrompt | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const endedRef = useRef(false);
  const progress = useProgress();
  const best = progress.speedRoundResults[topic.id];

  useEffect(() => {
    if (status !== 'playing') return;
    if (secondsLeft <= 0) {
      finish();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, secondsLeft]);

  if (topic.vocabulary.length < 2) {
    return <p className="text-sm text-gray-500 italic">Not enough vocabulary yet for a speed round.</p>;
  }

  function finish() {
    if (endedRef.current) return;
    endedRef.current = true;
    setStatus('finished');
    recordSpeedRoundResult(topic.id, score);
  }

  function start() {
    endedRef.current = false;
    setScore(0);
    setLives(MAX_LIVES);
    setSecondsLeft(ROUND_SECONDS);
    setPrompt(generateSpeedPrompt(topic));
    setStatus('playing');
  }

  function answer(choice: boolean) {
    if (status !== 'playing' || !prompt) return;
    const correct = choice === prompt.isCorrect;
    if (correct) {
      setScore((s) => s + 1);
      setPrompt(generateSpeedPrompt(topic));
      return;
    }
    const next = lives - 1;
    setLives(next);
    if (next <= 0) {
      finish();
    } else {
      setPrompt(generateSpeedPrompt(topic));
    }
  }

  if (status === 'idle') {
    return (
      <div className="border border-gray-200 rounded-xl bg-white p-6 space-y-3">
        <p className="text-sm text-gray-600">
          You'll see a term and a definition. Decide if the definition is correct or not, as fast as you
          can. You have {MAX_LIVES} lives and {ROUND_SECONDS} seconds.
        </p>
        {best && <p className="text-sm text-gray-400">Best score: {best.bestScore}</p>}
        <button
          onClick={start}
          className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-medium hover:bg-orange-700"
        >
          Start Speed Round
        </button>
      </div>
    );
  }

  if (status === 'finished') {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4 space-y-2">
        <p className="font-medium text-green-800">Final score: {score}</p>
        {best && <p className="text-sm text-green-700">Best score: {best.bestScore}</p>}
        <button
          onClick={start}
          className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
        >
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Score: {score}</span>
        <span>
          Lives: {lives} / {MAX_LIVES}
        </span>
        <span>Time: {secondsLeft}s</span>
      </div>

      {prompt && (
        <div className="border border-gray-200 rounded-xl bg-white p-6 space-y-3">
          <p className="text-lg font-medium text-gray-900">{prompt.term}</p>
          <p className="text-gray-600">{prompt.shownDefinition}</p>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => answer(true)}
          className="flex-1 px-4 py-3 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700"
        >
          True
        </button>
        <button
          onClick={() => answer(false)}
          className="flex-1 px-4 py-3 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600"
        >
          False
        </button>
      </div>
    </div>
  );
}
