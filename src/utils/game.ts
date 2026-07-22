import type { Topic } from '../types/topic';

export interface GameCard {
  id: string;
  pairId: string;
  role: 'term' | 'definition';
  text: string;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Builds a shuffled deck of term/definition card pairs for the match game. */
export function generateGameCards(topic: Topic, maxPairs = 8): GameCard[] {
  const pool = shuffle(topic.vocabulary).slice(0, maxPairs);
  const cards: GameCard[] = [];

  pool.forEach((item, index) => {
    const pairId = `${topic.slug}::pair::${index}`;
    cards.push({ id: `${pairId}::term`, pairId, role: 'term', text: item.term });
    cards.push({ id: `${pairId}::definition`, pairId, role: 'definition', text: item.definition });
  });

  return shuffle(cards);
}

export interface SpeedPrompt {
  term: string;
  shownDefinition: string;
  isCorrect: boolean;
}

/**
 * Builds one true/false prompt for the speed round: either a term's real
 * definition, or another term's definition swapped in as a decoy.
 */
export function generateSpeedPrompt(topic: Topic): SpeedPrompt | null {
  const vocab = topic.vocabulary;
  if (vocab.length < 2) return null;

  const item = vocab[Math.floor(Math.random() * vocab.length)];
  const showCorrect = Math.random() < 0.5;

  if (showCorrect) {
    return { term: item.term, shownDefinition: item.definition, isCorrect: true };
  }

  const decoys = vocab.filter((v) => v.term !== item.term);
  const decoy = decoys[Math.floor(Math.random() * decoys.length)];
  return { term: item.term, shownDefinition: decoy.definition, isCorrect: false };
}

export interface ScrambleTile {
  id: string;
  letter: string;
}

export interface ScrambleRound {
  id: string;
  term: string;
  definition: string;
  tiles: ScrambleTile[];
}

/** Builds scrambled-letter rounds for the word scramble game, one per vocabulary term. */
export function generateScrambleRounds(topic: Topic, maxRounds = 6): ScrambleRound[] {
  const pool = shuffle(topic.vocabulary).slice(0, maxRounds);

  return pool.map((item, index) => {
    const roundId = `${topic.slug}::scramble::${index}`;
    const letters = item.term.toUpperCase().replace(/[^A-Z]/g, '').split('');
    const tiles = shuffle(letters.map((letter, letterIndex) => ({ id: `${roundId}::${letterIndex}`, letter })));
    return { id: roundId, term: item.term, definition: item.definition, tiles };
  });
}
