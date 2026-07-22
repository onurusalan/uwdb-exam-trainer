import type { Difficulty, Question, Topic } from '../types/topic';

export type FlashcardType = 'vocabulary' | 'golden_sentence' | 'memory_box';

export interface FlashcardData {
  id: string;
  type: FlashcardType;
  front: string;
  back: string;
}

/** Builds the flashcard deck for a topic from its vocabulary, golden sentences, and memory box. */
export function generateFlashcards(topic: Topic): FlashcardData[] {
  const cards: FlashcardData[] = [];

  topic.vocabulary.forEach((item, index) => {
    cards.push({
      id: `${topic.slug}::vocabulary::${index}`,
      type: 'vocabulary',
      front: item.term,
      back: `${item.definition}\n\nExample: ${item.example}`,
    });
  });

  topic.goldenSentences.forEach((sentence, index) => {
    cards.push({
      id: `${topic.slug}::golden_sentence::${index}`,
      type: 'golden_sentence',
      front: 'Golden sentence',
      back: sentence,
    });
  });

  topic.memoryBox.forEach((item, index) => {
    cards.push({
      id: `${topic.slug}::memory_box::${index}`,
      type: 'memory_box',
      front: 'Memory box',
      back: item,
    });
  });

  return cards;
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface KeywordCheckResult {
  correct: boolean;
  matchedKeywords: string[];
  missedKeywords: string[];
}

/**
 * Grades a short-definition answer without AI: it checks how many of the
 * expected keywords appear in the answer text and requires at least 60% of
 * them (minimum one) to count the answer as correct.
 */
export function checkShortDefinitionAnswer(answer: string, keywords: string[]): KeywordCheckResult {
  const normalizedAnswer = normalizeText(answer);
  const matchedKeywords: string[] = [];
  const missedKeywords: string[] = [];

  for (const keyword of keywords) {
    const normalizedKeyword = normalizeText(keyword);
    if (normalizedKeyword && normalizedAnswer.includes(normalizedKeyword)) {
      matchedKeywords.push(keyword);
    } else {
      missedKeywords.push(keyword);
    }
  }

  if (keywords.length === 0) {
    return { correct: normalizedAnswer.length > 0, matchedKeywords, missedKeywords };
  }

  const requiredMatches = Math.max(1, Math.ceil(keywords.length * 0.6));
  return {
    correct: matchedKeywords.length >= requiredMatches,
    matchedKeywords,
    missedKeywords,
  };
}

export function isQuestionCorrect(question: Question, userAnswer: string | boolean | undefined): boolean {
  if (userAnswer === undefined) return false;
  switch (question.type) {
    case 'multiple_choice':
    case 'scenario':
      return userAnswer === question.correctAnswer;
    case 'true_false':
      return userAnswer === question.correctAnswer;
    case 'short_definition':
    case 'conceptual':
      return checkShortDefinitionAnswer(String(userAnswer), question.keywords).correct;
    default:
      return false;
  }
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface MockQuestion {
  topicId: number;
  topicSlug: string;
  topicTitle: string;
  difficulty: Difficulty;
  question: Question;
}

/**
 * Builds a full mock exam by pooling every question from every topic that
 * has content, shuffled into exam order. Since each topic's bank has 6
 * questions, this always includes well above the required 4-5 per topic.
 * Pass maxQuestions to cap the pool after shuffling (used by Boss Exams).
 */
export function generateMockTestQuestions(topics: Topic[], maxQuestions?: number): MockQuestion[] {
  const pool: MockQuestion[] = [];
  for (const topic of topics) {
    for (const question of topic.questions) {
      pool.push({
        topicId: topic.id,
        topicSlug: topic.slug,
        topicTitle: topic.title,
        difficulty: topic.difficulty,
        question,
      });
    }
  }
  const shuffled = shuffle(pool);
  return maxQuestions ? shuffled.slice(0, maxQuestions) : shuffled;
}
