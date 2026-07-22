import { useSyncExternalStore } from 'react';
import type { Topic, TopicStatus } from '../types/topic';

const STORAGE_KEY = 'uwdb-exam-trainer:progress:v1';
const WEAK_TOPIC_THRESHOLD = 0.7;

export interface QuizAttempt {
  score: number;
  total: number;
  completedAt: string;
}

export interface WrongQuestionEntry {
  topicId: number;
  topicSlug: string;
  topicTitle: string;
  questionId: string;
  question: string;
  timesWrong: number;
  lastAttemptedAt: string;
}

export interface FlashcardEntry {
  known: boolean;
  updatedAt: string;
}

export interface GameResult {
  bestMoves: number;
  bestTimeSeconds: number;
  playsCount: number;
  lastPlayedAt: string;
}

export interface SpeedRoundResult {
  bestScore: number;
  playsCount: number;
  lastPlayedAt: string;
}

export interface ScrambleResult {
  bestScore: number;
  totalRounds: number;
  playsCount: number;
  lastPlayedAt: string;
}

export interface MockTestResult {
  bestScore: number;
  lastScore: number;
  totalQuestions: number;
  attemptsCount: number;
  lastTakenAt: string;
}

export interface ProgressState {
  topicStatus: Record<number, TopicStatus>;
  quizAttempts: Record<number, QuizAttempt>;
  wrongQuestions: Record<string, WrongQuestionEntry>;
  flashcards: Record<string, FlashcardEntry>;
  gameResults: Record<number, GameResult>;
  speedRoundResults: Record<number, SpeedRoundResult>;
  scrambleResults: Record<number, ScrambleResult>;
  /** ISO timestamp of the last time a topic was studied in any way (quiz, flashcards, games, or marked). */
  topicActivity: Record<number, string>;
  mockTestResult: MockTestResult | null;
}

function defaultState(): ProgressState {
  return {
    topicStatus: {},
    quizAttempts: {},
    wrongQuestions: {},
    flashcards: {},
    gameResults: {},
    speedRoundResults: {},
    scrambleResults: {},
    topicActivity: {},
    mockTestResult: null,
  };
}

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeProgress(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readFromStorage(): ProgressState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

let cache: ProgressState = readFromStorage();

function persist(next: ProgressState): void {
  cache = next;
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emitChange();
}

export function getProgress(): ProgressState {
  return cache;
}

/** React hook that re-renders whenever progress changes, anywhere in the app. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribeProgress, getProgress, getProgress);
}

/** Wipes all locally-saved progress. Used by the "Reset Progress" control. */
export function resetProgress(): void {
  persist(defaultState());
}

/** Serialises all progress to a JSON string, for download as a backup file. */
export function exportProgress(): string {
  return JSON.stringify(cache, null, 2);
}

export interface ImportResult {
  success: boolean;
  error?: string;
}

/**
 * Restores progress from a previously exported JSON string. Unknown or
 * missing fields fall back to defaults, so backups remain forward-compatible.
 */
export function importProgress(json: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { success: false, error: 'The file is not valid JSON.' };
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return { success: false, error: 'The file does not contain a valid progress backup.' };
  }

  persist({ ...defaultState(), ...(parsed as Partial<ProgressState>) });
  return { success: true };
}

/**
 * Records that a topic was just studied in some way, for the smart review queue.
 * Only mutates the in-memory cache — callers that use this standalone (rather
 * than as part of another persist() call below) must follow it with a write,
 * e.g. via recordQuestionResult, or it won't be saved until the next persist.
 */
export function touchTopicActivity(topicId: number): void {
  cache = { ...cache, topicActivity: { ...cache.topicActivity, [topicId]: new Date().toISOString() } };
}

export function setTopicStatus(topicId: number, status: TopicStatus): void {
  touchTopicActivity(topicId);
  persist({
    ...cache,
    topicStatus: { ...cache.topicStatus, [topicId]: status },
  });
}

export function markTopicCompleted(topicId: number): void {
  setTopicStatus(topicId, 'completed');
}

export function markTopicInProgress(topicId: number): void {
  if (cache.topicStatus[topicId] === 'completed') return;
  setTopicStatus(topicId, 'in_progress');
}

export function recordQuizAttempt(topicId: number, score: number, total: number): void {
  touchTopicActivity(topicId);
  persist({
    ...cache,
    quizAttempts: {
      ...cache.quizAttempts,
      [topicId]: { score, total, completedAt: new Date().toISOString() },
    },
  });
}

export function recordQuestionResult(
  topicId: number,
  topicSlug: string,
  topicTitle: string,
  questionId: string,
  question: string,
  correct: boolean,
): void {
  const key = `${topicSlug}::${questionId}`;
  const wrongQuestions = { ...cache.wrongQuestions };
  if (correct) {
    delete wrongQuestions[key];
  } else {
    const existing = wrongQuestions[key];
    wrongQuestions[key] = {
      topicId,
      topicSlug,
      topicTitle,
      questionId,
      question,
      timesWrong: (existing?.timesWrong ?? 0) + 1,
      lastAttemptedAt: new Date().toISOString(),
    };
  }
  persist({ ...cache, wrongQuestions });
}

export function setFlashcardKnown(cardId: string, known: boolean, topicId?: number): void {
  if (topicId !== undefined) touchTopicActivity(topicId);
  persist({
    ...cache,
    flashcards: {
      ...cache.flashcards,
      [cardId]: { known, updatedAt: new Date().toISOString() },
    },
  });
}

export function getFlashcardState(cardId: string): FlashcardEntry | undefined {
  return cache.flashcards[cardId];
}

export function recordGameResult(topicId: number, moves: number, timeSeconds: number): void {
  touchTopicActivity(topicId);
  const existing = cache.gameResults[topicId];
  persist({
    ...cache,
    gameResults: {
      ...cache.gameResults,
      [topicId]: {
        bestMoves: existing ? Math.min(existing.bestMoves, moves) : moves,
        bestTimeSeconds: existing ? Math.min(existing.bestTimeSeconds, timeSeconds) : timeSeconds,
        playsCount: (existing?.playsCount ?? 0) + 1,
        lastPlayedAt: new Date().toISOString(),
      },
    },
  });
}

export function recordSpeedRoundResult(topicId: number, score: number): void {
  touchTopicActivity(topicId);
  const existing = cache.speedRoundResults[topicId];
  persist({
    ...cache,
    speedRoundResults: {
      ...cache.speedRoundResults,
      [topicId]: {
        bestScore: existing ? Math.max(existing.bestScore, score) : score,
        playsCount: (existing?.playsCount ?? 0) + 1,
        lastPlayedAt: new Date().toISOString(),
      },
    },
  });
}

export function recordScrambleResult(topicId: number, score: number, totalRounds: number): void {
  touchTopicActivity(topicId);
  const existing = cache.scrambleResults[topicId];
  persist({
    ...cache,
    scrambleResults: {
      ...cache.scrambleResults,
      [topicId]: {
        bestScore: existing ? Math.max(existing.bestScore, score) : score,
        totalRounds,
        playsCount: (existing?.playsCount ?? 0) + 1,
        lastPlayedAt: new Date().toISOString(),
      },
    },
  });
}

export function recordMockTestResult(score: number, totalQuestions: number): void {
  const existing = cache.mockTestResult;
  persist({
    ...cache,
    mockTestResult: {
      bestScore: existing ? Math.max(existing.bestScore, score) : score,
      lastScore: score,
      totalQuestions,
      attemptsCount: (existing?.attemptsCount ?? 0) + 1,
      lastTakenAt: new Date().toISOString(),
    },
  });
}

/** Overlays locally-saved status onto topics loaded from JSON content files. */
export function applyProgressToTopics(topics: Topic[], progress: ProgressState): Topic[] {
  return topics.map((topic) => ({
    ...topic,
    status: progress.topicStatus[topic.id] ?? topic.status,
  }));
}

export function getWeakTopics(topics: Topic[], progress: ProgressState): Topic[] {
  return topics.filter((topic) => {
    const attempt = progress.quizAttempts[topic.id];
    if (!attempt || attempt.total === 0) return false;
    return attempt.score / attempt.total < WEAK_TOPIC_THRESHOLD;
  });
}

/** How long to wait before a topic is due for review again, based on last quiz accuracy. */
const REVIEW_INTERVAL_DAYS = {
  strong: 14, // accuracy >= 80%
  medium: 5, // accuracy >= 50%
  weak: 2, // accuracy < 50%
  untested: 3, // studied (flashcards/games) but no quiz attempt yet
} as const;

export interface ReviewSuggestion {
  topic: Topic;
  daysSinceActivity: number;
  suggestedIntervalDays: number;
  daysOverdue: number;
  reason: string;
}

/**
 * A lightweight, locally-computed spaced-repetition queue: topics you have
 * already studied become "due" again after an interval based on how well
 * you did last time (weaker performance = sooner review), ranked by how
 * overdue they are. Topics never studied are not review candidates.
 */
export function getSmartReviewSuggestions(topics: Topic[], progress: ProgressState): ReviewSuggestion[] {
  const now = Date.now();
  const suggestions: ReviewSuggestion[] = [];

  for (const topic of topics) {
    const lastActivity = progress.topicActivity[topic.id];
    if (!lastActivity) continue;

    const daysSinceActivity = (now - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24);
    const attempt = progress.quizAttempts[topic.id];

    let intervalDays: number = REVIEW_INTERVAL_DAYS.untested;
    let reason = "Studied with flashcards or games, but no quiz attempt yet";

    if (attempt && attempt.total > 0) {
      const accuracy = attempt.score / attempt.total;
      if (accuracy >= 0.8) {
        intervalDays = REVIEW_INTERVAL_DAYS.strong;
        reason = `Last quiz score was strong (${attempt.score}/${attempt.total})`;
      } else if (accuracy >= 0.5) {
        intervalDays = REVIEW_INTERVAL_DAYS.medium;
        reason = `Last quiz score was ${attempt.score}/${attempt.total} — worth another pass`;
      } else {
        intervalDays = REVIEW_INTERVAL_DAYS.weak;
        reason = `Last quiz score was low (${attempt.score}/${attempt.total})`;
      }
    }

    const daysOverdue = daysSinceActivity - intervalDays;
    if (daysOverdue >= 0) {
      suggestions.push({
        topic,
        daysSinceActivity: Math.round(daysSinceActivity),
        suggestedIntervalDays: intervalDays,
        daysOverdue: Math.round(daysOverdue),
        reason,
      });
    }
  }

  return suggestions.sort((a, b) => b.daysOverdue - a.daysOverdue);
}

/** First non-completed topic (in syllabus order) that already has written content. */
export function getNextRecommendedTopic(topics: Topic[]): Topic | null {
  for (const topic of topics) {
    if (topic.status !== 'completed' && topic.simpleExplanation.trim().length > 0) {
      return topic;
    }
  }
  return null;
}

export interface DifficultyStats {
  completed: number;
  total: number;
}

export function getDifficultyProgress(topics: Topic[]): Record<'easy' | 'medium' | 'hard', DifficultyStats> {
  const result: Record<'easy' | 'medium' | 'hard', DifficultyStats> = {
    easy: { completed: 0, total: 0 },
    medium: { completed: 0, total: 0 },
    hard: { completed: 0, total: 0 },
  };
  for (const topic of topics) {
    result[topic.difficulty].total += 1;
    if (topic.status === 'completed') result[topic.difficulty].completed += 1;
  }
  return result;
}
