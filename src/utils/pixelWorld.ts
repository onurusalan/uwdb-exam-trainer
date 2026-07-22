import type { MultipleChoiceQuestion, Question, Topic } from '../types/topic';

/** 13-wide x 10-tall outdoor campus grid. See TILE_LEGEND for what each character means. */
export const MAP_ROWS = [
  '#############',
  '#EEE.....MMM#',
  '#EEE.....MMM#',
  '#.e.......m.#',
  '#...........#',
  '#...........#',
  '#.l.......c.#',
  '#LLL.....CCC#',
  '#LLL.....CCC#',
  '#############',
];

export const GRID_COLS = MAP_ROWS[0].length;
export const GRID_ROWS = MAP_ROWS.length;

export type TileChar = (typeof MAP_ROWS)[number][number];

export const BLOCKED_TILES = new Set(['#', 'E', 'M', 'L', 'C']);

export type BuildingKind = 'economics' | 'management' | 'library' | 'cafe';

export const DOOR_TILE_TO_BUILDING: Record<string, BuildingKind> = {
  e: 'economics',
  m: 'management',
  l: 'library',
  c: 'cafe',
};

export const PLAYER_START = { x: 6, y: 4 };

export function isWalkable(x: number, y: number): boolean {
  if (y < 0 || y >= GRID_ROWS || x < 0 || x >= GRID_COLS) return false;
  const tile = MAP_ROWS[y][x];
  return !BLOCKED_TILES.has(tile);
}

export function tileAt(x: number, y: number): string {
  if (y < 0 || y >= GRID_ROWS || x < 0 || x >= GRID_COLS) return '#';
  return MAP_ROWS[y][x];
}

export const RANKS = [
  { name: 'Freshman', minXp: 0 },
  { name: 'Sophomore', minXp: 150 },
  { name: 'Junior', minXp: 400 },
  { name: 'Senior', minXp: 800 },
  { name: 'Graduate', minXp: 1400 },
  { name: 'UW Candidate', minXp: 2200 },
] as const;

export function getRank(xp: number): { name: string; index: number; nextMinXp: number | null; progress: number } {
  let currentIndex = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) currentIndex = i;
  }
  const current = RANKS[currentIndex];
  const next = RANKS[currentIndex + 1];
  const progress = next ? (xp - current.minXp) / (next.minXp - current.minXp) : 1;
  return { name: current.name, index: currentIndex, nextMinXp: next ? next.minXp : null, progress };
}

export function getEconomicsTopics(topics: Topic[]): Topic[] {
  return topics.filter((t) => t.section === 'Microeconomics' || t.section === 'Macroeconomics');
}

export function getManagementTopics(topics: Topic[]): Topic[] {
  return topics.filter((t) => t.section === 'Management');
}

export interface ChestDef {
  id: string;
  topicId: number;
  topicTitle: string;
  question: Question;
  x: number;
  y: number;
}

export interface CrystalDef {
  id: string;
  topicId: number;
  topicTitle: string;
  fact: string;
  x: number;
  y: number;
}

export interface StoneDef {
  id: string;
  topicId: number;
  topicTitle: string;
  name: string;
  formula: string;
  explanation: string;
  x: number;
  y: number;
}

// Coordinates deliberately avoid every tile adjacent to a building door
// (e.g. (1,3)/(3,3)/(2,4) around the Economics door at (2,3)) so each door
// always has at least one clear, collectible-free path leading to it.
const CHEST_COORDS: [number, number][] = [
  [4, 3],
  [5, 3],
  [6, 3],
  [7, 3],
  [8, 3],
  [1, 4],
  [3, 4],
  [4, 4],
  [5, 4],
  [7, 4],
];

const CRYSTAL_COORDS: [number, number][] = [
  [8, 4],
  [9, 4],
  [11, 4],
  [1, 5],
  [3, 5],
  [4, 5],
  [5, 5],
  [6, 5],
];

const STONE_COORDS: [number, number][] = [
  [7, 5],
  [8, 5],
  [9, 5],
  [11, 5],
  [4, 6],
];

function pickEvenlySpaced<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  const step = items.length / count;
  const picks: T[] = [];
  for (let i = 0; i < count; i++) {
    picks.push(items[Math.floor(i * step)]);
  }
  return picks;
}

/** Curated, deterministic set of quiz chests spread across all topics with content. */
export function buildChestDefs(topics: Topic[]): ChestDef[] {
  const withQuestions = topics.filter((t) => t.questions.length > 0);
  const picks = pickEvenlySpaced(withQuestions, CHEST_COORDS.length);
  return picks.map((topic, i) => {
    const mc = topic.questions.find((q): q is MultipleChoiceQuestion => q.type === 'multiple_choice');
    const [x, y] = CHEST_COORDS[i];
    return {
      id: `chest-${topic.id}`,
      topicId: topic.id,
      topicTitle: topic.title,
      question: mc ?? topic.questions[0],
      x,
      y,
    };
  });
}

/** Curated, deterministic set of memory crystals drawn from topics' Memory Box facts. */
export function buildCrystalDefs(topics: Topic[]): CrystalDef[] {
  const withFacts = topics.filter((t) => t.memoryBox.length > 0);
  const picks = pickEvenlySpaced(withFacts, CRYSTAL_COORDS.length);
  return picks.map((topic, i) => {
    const [x, y] = CRYSTAL_COORDS[i];
    return {
      id: `crystal-${topic.id}`,
      topicId: topic.id,
      topicTitle: topic.title,
      fact: topic.memoryBox[0],
      x,
      y,
    };
  });
}

/** Curated, deterministic set of formula stones drawn from topics that actually have formulas. */
export function buildStoneDefs(topics: Topic[]): StoneDef[] {
  const withFormulas = topics.filter((t) => t.formulas.length > 0);
  const picks = pickEvenlySpaced(withFormulas, STONE_COORDS.length);
  return picks.map((topic, i) => {
    const [x, y] = STONE_COORDS[i];
    const formula = topic.formulas[0];
    return {
      id: `stone-${topic.id}`,
      topicId: topic.id,
      topicTitle: topic.title,
      name: formula.name,
      formula: formula.formula,
      explanation: formula.explanation,
      x,
      y,
    };
  });
}

export interface AchievementDef {
  id: string;
  label: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_topic', label: 'First Topic', description: 'Complete your first professor lesson.', icon: '🎓' },
  { id: 'vocab_master', label: 'Vocabulary Master', description: 'Collect 20 vocabulary cards.', icon: '📖' },
  { id: 'economics_expert', label: 'Economics Expert', description: 'Complete every Economics lesson.', icon: '📈' },
  { id: 'management_expert', label: 'Management Expert', description: 'Complete every Management lesson.', icon: '🧭' },
  { id: 'century_club', label: '100 Correct Answers', description: 'Answer 100 questions correctly.', icon: '💯' },
  { id: 'week_streak', label: '7-Day Streak', description: 'Visit the campus on 7 different days.', icon: '🔥' },
];

/** Groups topics into "chapters" of 5 for Boss Exams, in syllabus (id) order. */
export function buildBossChapters(topics: Topic[]): Topic[][] {
  const sorted = [...topics].sort((a, b) => a.id - b.id);
  const chapters: Topic[][] = [];
  for (let i = 0; i < sorted.length; i += 5) {
    chapters.push(sorted.slice(i, i + 5));
  }
  return chapters;
}
