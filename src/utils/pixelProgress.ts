import { useSyncExternalStore } from 'react';
import { ACHIEVEMENTS } from './pixelWorld';

const STORAGE_KEY = 'uwdb-pixel-mode:v1';

export interface DailyQuestGoals {
  cards: number;
  questions: number;
  topics: number;
}

export interface DailyQuestProgress {
  cards: number;
  questions: number;
  topics: number;
}

export interface PixelState {
  xp: number;
  coins: number;
  stars: number;
  collectedCardIds: string[];
  collectedCrystalIds: string[];
  collectedStoneIds: string[];
  openedChestIds: string[];
  visitedTopicIds: number[];
  correctAnswersCount: number;
  wrongAnswersCount: number;
  achievements: string[];
  loginDates: string[];
  dailyQuestDate: string;
  dailyQuestGoals: DailyQuestGoals;
  dailyQuestProgress: DailyQuestProgress;
  dailyQuestClaimed: boolean;
  bossChaptersCleared: number[];
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function freshDailyGoals(): DailyQuestGoals {
  return { cards: 10, questions: 5, topics: 1 };
}

function defaultState(): PixelState {
  return {
    xp: 0,
    coins: 0,
    stars: 0,
    collectedCardIds: [],
    collectedCrystalIds: [],
    collectedStoneIds: [],
    openedChestIds: [],
    visitedTopicIds: [],
    correctAnswersCount: 0,
    wrongAnswersCount: 0,
    achievements: [],
    loginDates: [],
    dailyQuestDate: todayStr(),
    dailyQuestGoals: freshDailyGoals(),
    dailyQuestProgress: { cards: 0, questions: 0, topics: 0 },
    dailyQuestClaimed: false,
    bossChaptersCleared: [],
  };
}

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

export function subscribePixel(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readFromStorage(): PixelState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<PixelState>;
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

let cache: PixelState = readFromStorage();

function persist(next: PixelState): void {
  cache = next;
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emitChange();
}

export function getPixelState(): PixelState {
  return cache;
}

/** React hook that re-renders whenever pixel-mode progress changes. */
export function usePixelState(): PixelState {
  return useSyncExternalStore(subscribePixel, getPixelState, getPixelState);
}

export function resetPixelProgress(): void {
  persist(defaultState());
}

function unlockLocally(state: PixelState, id: string): PixelState {
  if (state.achievements.includes(id)) return state;
  return { ...state, achievements: [...state.achievements, id] };
}

function applyAchievementChecks(state: PixelState): PixelState {
  let next = state;
  if (next.visitedTopicIds.length >= 1) next = unlockLocally(next, 'first_topic');
  if (next.collectedCardIds.length >= 20) next = unlockLocally(next, 'vocab_master');
  if (next.correctAnswersCount >= 100) next = unlockLocally(next, 'century_club');
  if (next.loginDates.length >= 7) next = unlockLocally(next, 'week_streak');
  return next;
}

/** Call once when entering Pixel Mode: records today's visit and resets the daily quest if the date rolled over. */
export function ensureDailyLogin(): void {
  const today = todayStr();
  let next = cache;
  let changed = false;

  if (!cache.loginDates.includes(today)) {
    next = { ...next, loginDates: [...next.loginDates, today].slice(-90) };
    changed = true;
  }
  if (cache.dailyQuestDate !== today) {
    next = {
      ...next,
      dailyQuestDate: today,
      dailyQuestGoals: freshDailyGoals(),
      dailyQuestProgress: { cards: 0, questions: 0, topics: 0 },
      dailyQuestClaimed: false,
    };
    changed = true;
  }
  if (changed) {
    persist(applyAchievementChecks(next));
  }
}

export function collectVocabularyCard(cardId: string): boolean {
  if (cache.collectedCardIds.includes(cardId)) return false;
  const next = applyAchievementChecks({
    ...cache,
    collectedCardIds: [...cache.collectedCardIds, cardId],
    xp: cache.xp + 5,
    dailyQuestProgress: { ...cache.dailyQuestProgress, cards: cache.dailyQuestProgress.cards + 1 },
  });
  persist(next);
  return true;
}

export function collectCrystal(crystalId: string): boolean {
  if (cache.collectedCrystalIds.includes(crystalId)) return false;
  persist(applyAchievementChecks({ ...cache, collectedCrystalIds: [...cache.collectedCrystalIds, crystalId], xp: cache.xp + 25 }));
  return true;
}

export function viewStone(stoneId: string): boolean {
  if (cache.collectedStoneIds.includes(stoneId)) return false;
  persist(applyAchievementChecks({ ...cache, collectedStoneIds: [...cache.collectedStoneIds, stoneId], xp: cache.xp + 15 }));
  return true;
}

export function openChest(chestId: string, correct: boolean): void {
  if (cache.openedChestIds.includes(chestId)) return;
  const next = applyAchievementChecks({
    ...cache,
    openedChestIds: [...cache.openedChestIds, chestId],
    coins: cache.coins + (correct ? 20 : 0),
    xp: cache.xp + (correct ? 20 : 5),
    stars: cache.stars + (correct ? 1 : 0),
    correctAnswersCount: cache.correctAnswersCount + (correct ? 1 : 0),
    wrongAnswersCount: cache.wrongAnswersCount + (correct ? 0 : 1),
    dailyQuestProgress: {
      ...cache.dailyQuestProgress,
      questions: cache.dailyQuestProgress.questions + (correct ? 1 : 0),
    },
  });
  persist(next);
}

export function recordLessonQuestion(correct: boolean): void {
  const next = applyAchievementChecks({
    ...cache,
    correctAnswersCount: cache.correctAnswersCount + (correct ? 1 : 0),
    wrongAnswersCount: cache.wrongAnswersCount + (correct ? 0 : 1),
    xp: cache.xp + (correct ? 10 : 2),
    coins: cache.coins + (correct ? 10 : 0),
    dailyQuestProgress: {
      ...cache.dailyQuestProgress,
      questions: cache.dailyQuestProgress.questions + (correct ? 1 : 0),
    },
  });
  persist(next);
}

/** Generic reward for winning a mini-game (Vocabulary Match, POLC Order, etc.). */
export function recordMiniGameWin(): void {
  persist(applyAchievementChecks({ ...cache, xp: cache.xp + 15, coins: cache.coins + 15 }));
}

export function completeTopicLesson(topicId: number): void {
  if (cache.visitedTopicIds.includes(topicId)) return;
  const next = applyAchievementChecks({
    ...cache,
    visitedTopicIds: [...cache.visitedTopicIds, topicId],
    xp: cache.xp + 15,
    stars: cache.stars + 1,
    dailyQuestProgress: { ...cache.dailyQuestProgress, topics: cache.dailyQuestProgress.topics + 1 },
  });
  persist(next);
}

export function clearBossChapter(chapterIndex: number): void {
  if (cache.bossChaptersCleared.includes(chapterIndex)) return;
  persist(
    applyAchievementChecks({
      ...cache,
      bossChaptersCleared: [...cache.bossChaptersCleared, chapterIndex],
      xp: cache.xp + 100,
      coins: cache.coins + 100,
      stars: cache.stars + 5,
    }),
  );
}

export function claimDailyQuest(): boolean {
  const { cards, questions, topics } = cache.dailyQuestProgress;
  const goals = cache.dailyQuestGoals;
  const done = cards >= goals.cards && questions >= goals.questions && topics >= goals.topics;
  if (!done || cache.dailyQuestClaimed) return false;
  persist({ ...cache, dailyQuestClaimed: true, xp: cache.xp + 50, coins: cache.coins + 50 });
  return true;
}

/** Checks subject-wide achievements that need the full topic list, called by the campus map on load/update. */
export function checkSubjectAchievements(economicsTopicIds: number[], managementTopicIds: number[]): void {
  let next = cache;
  if (economicsTopicIds.length > 0 && economicsTopicIds.every((id) => next.visitedTopicIds.includes(id))) {
    next = unlockLocally(next, 'economics_expert');
  }
  if (managementTopicIds.length > 0 && managementTopicIds.every((id) => next.visitedTopicIds.includes(id))) {
    next = unlockLocally(next, 'management_expert');
  }
  if (next !== cache) persist(next);
}

export function getAchievementDefs() {
  return ACHIEVEMENTS;
}
