import { useMemo, useState } from 'react';
import type { Topic } from '../types/topic';
import { recordMiniGameWin } from '../utils/pixelProgress';
import PixelModalShell from './PixelModalShell';

interface PixelMiniGamesProps {
  topics: Topic[];
  onClose: () => void;
}

type GameKey = 'menu' | 'vocab-match' | 'polc-order';

const COMING_SOON = [
  'Drag GDP Components (AD = C + I + G + NX)',
  'PESTEL Puzzle',
  'Supply and Demand Graph Builder',
  'Profit Formula Puzzle (TR, TC, Profit)',
];

export default function PixelMiniGames({ topics, onClose }: PixelMiniGamesProps) {
  const [game, setGame] = useState<GameKey>('menu');

  return (
    <PixelModalShell
      title="🎮 Mini-Games"
      onClose={game === 'menu' ? onClose : () => setGame('menu')}
      closeLabel={game === 'menu' ? 'Leave' : 'Back'}
    >
      {game === 'menu' && (
        <div className="space-y-2">
          <button
            onClick={() => setGame('vocab-match')}
            className="pixel-btn block w-full text-left border-amber-900 bg-white px-3 py-2 text-sm hover:bg-amber-100"
          >
            <span className="font-bold">🧩 Match Vocabulary</span>
            <span className="block text-xs text-amber-700">Term → Definition, straight from your collected topics.</span>
          </button>
          <button
            onClick={() => setGame('polc-order')}
            className="pixel-btn block w-full text-left border-amber-900 bg-white px-3 py-2 text-sm hover:bg-amber-100"
          >
            <span className="font-bold">🔢 Arrange POLC</span>
            <span className="block text-xs text-amber-700">Put Planning, Organizing, Leading, Controlling in order.</span>
          </button>
          {COMING_SOON.map((label) => (
            <div key={label} className="pixel-border border-gray-300 bg-gray-100 px-3 py-2 text-sm opacity-60">
              <span className="font-bold">🔒 {label}</span>
              <span className="block text-xs text-gray-500">Coming soon</span>
            </div>
          ))}
        </div>
      )}

      {game === 'vocab-match' && <VocabMatchGame topics={topics} />}
      {game === 'polc-order' && <PolcOrderGame />}
    </PixelModalShell>
  );
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function VocabMatchGame({ topics }: { topics: Topic[] }) {
  const [roundKey, setRoundKey] = useState(0);
  const pairs = useMemo(() => {
    const pool = topics.flatMap((t) => t.vocabulary.map((v) => ({ term: v.term, definition: v.definition })));
    return shuffle(pool).slice(0, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, roundKey]);

  const terms = useMemo(() => shuffle(pairs.map((p) => p.term)), [pairs]);
  const definitions = useMemo(() => shuffle(pairs.map((p) => p.definition)), [pairs]);

  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const won = matched.size === pairs.length && pairs.length > 0;

  function pickTerm(term: string) {
    if (matched.has(term)) return;
    setSelectedTerm(term);
  }

  function pickDefinition(definition: string) {
    if (!selectedTerm) return;
    const correctPair = pairs.find((p) => p.term === selectedTerm);
    if (correctPair && correctPair.definition === definition) {
      const next = new Set(matched);
      next.add(selectedTerm);
      setMatched(next);
      setSelectedTerm(null);
      if (next.size === pairs.length) recordMiniGameWin();
    } else {
      setWrongFlash(definition);
      setTimeout(() => setWrongFlash(null), 400);
    }
  }

  if (pairs.length === 0) {
    return <p className="text-sm text-amber-700">Collect a few vocabulary cards first, then come back to play!</p>;
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-amber-700">Tap a term, then tap its matching definition.</p>
      <p className="text-xs">
        Matched: {matched.size} / {pairs.length}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          {terms.map((term) => (
            <button
              key={term}
              disabled={matched.has(term)}
              onClick={() => pickTerm(term)}
              className={`pixel-btn block w-full text-left border-amber-900 px-2 py-1.5 text-xs ${
                matched.has(term)
                  ? 'bg-green-200 opacity-60'
                  : selectedTerm === term
                    ? 'bg-blue-200'
                    : 'bg-white hover:bg-amber-100'
              }`}
            >
              {term}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          {definitions.map((definition) => (
            <button
              key={definition}
              onClick={() => pickDefinition(definition)}
              className={`pixel-btn block w-full text-left border-amber-900 px-2 py-1.5 text-xs ${
                wrongFlash === definition ? 'bg-red-200' : 'bg-white hover:bg-amber-100'
              }`}
            >
              {definition}
            </button>
          ))}
        </div>
      </div>
      {won && (
        <div className="pixel-border border-green-400 bg-green-50 p-3 text-center space-y-2">
          <p className="font-bold text-green-800">🎉 All matched! +15 XP, +15 🪙</p>
          <button
            onClick={() => {
              setRoundKey((k) => k + 1);
              setMatched(new Set());
              setSelectedTerm(null);
            }}
            className="pixel-btn border-amber-900 bg-white px-3 py-1 text-xs hover:bg-amber-100"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}

const POLC_CORRECT = ['Planning', 'Organizing', 'Leading', 'Controlling'];

function PolcOrderGame() {
  const [roundKey, setRoundKey] = useState(0);
  const tiles = useMemo(() => shuffle(POLC_CORRECT), [roundKey]);
  const [order, setOrder] = useState<string[]>([]);
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null);

  const available = tiles.filter((t) => !order.includes(t));

  function pick(word: string) {
    if (result) return;
    const next = [...order, word];
    setOrder(next);
    if (next.length === POLC_CORRECT.length) {
      const correct = next.every((w, i) => w === POLC_CORRECT[i]);
      setResult(correct ? 'correct' : 'incorrect');
      if (correct) recordMiniGameWin();
    }
  }

  function reset() {
    setRoundKey((k) => k + 1);
    setOrder([]);
    setResult(null);
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-amber-700">Click the four management functions in the correct order.</p>
      <div className="flex flex-wrap gap-2 min-h-[40px]">
        {order.map((word, i) => (
          <span key={i} className="pixel-border border-blue-400 bg-blue-50 px-2 py-1 text-xs font-bold">
            {i + 1}. {word}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {available.map((word) => (
          <button
            key={word}
            onClick={() => pick(word)}
            className="pixel-btn border-amber-900 bg-white px-3 py-1.5 text-sm hover:bg-amber-100"
          >
            {word}
          </button>
        ))}
      </div>
      {result && (
        <div
          className={`pixel-border p-3 text-center space-y-2 ${
            result === 'correct' ? 'border-green-400 bg-green-50' : 'border-red-400 bg-red-50'
          }`}
        >
          <p className={`font-bold ${result === 'correct' ? 'text-green-800' : 'text-red-700'}`}>
            {result === 'correct' ? '🎉 Correct! +15 XP, +15 🪙' : `Not quite. Correct order: ${POLC_CORRECT.join(' → ')}`}
          </p>
          <button onClick={reset} className="pixel-btn border-amber-900 bg-white px-3 py-1 text-xs hover:bg-amber-100">
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
