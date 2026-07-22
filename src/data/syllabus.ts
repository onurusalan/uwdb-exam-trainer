import type { Difficulty, Topic } from '../types/topic';
import { topics as topicContents } from './topics';

export interface SyllabusEntry {
  id: number;
  slug: string;
  title: string;
  section: string;
  difficulty: Difficulty;
}

/**
 * Master list of all 38 exam topics. This drives the topic list, dashboard
 * grouping, and navigation, independent of whether a topic's JSON content
 * file has been written yet.
 *
 * To add a new topic:
 * 1. Add an entry here with a unique id, slug, title, section, and difficulty.
 * 2. Copy src/data/topics/topic-template.json to
 *    src/data/topics/topic-0XX-<slug>.json and fill it in.
 * The slug here MUST match the "slug" field inside that JSON file.
 */
export const syllabus: SyllabusEntry[] = [
  // EASY
  { id: 1, slug: 'economics-and-the-economy', title: 'Economics and the Economy', section: 'Microeconomics', difficulty: 'easy' },
  { id: 2, slug: 'tools-of-economic-analysis', title: 'Tools of Economic Analysis', section: 'Microeconomics', difficulty: 'easy' },
  { id: 3, slug: 'demand-supply-and-the-market', title: 'Demand, Supply and the Market', section: 'Microeconomics', difficulty: 'easy' },
  { id: 4, slug: 'introducing-supply-decisions', title: 'Introducing Supply Decisions', section: 'Microeconomics', difficulty: 'easy' },
  { id: 5, slug: 'output-and-aggregate-demand', title: 'Output and Aggregate Demand', section: 'Macroeconomics', difficulty: 'easy' },
  { id: 6, slug: 'money-and-banking', title: 'Money and Banking', section: 'Macroeconomics', difficulty: 'easy' },
  { id: 7, slug: 'introduction-to-management', title: 'Introduction to Management', section: 'Management', difficulty: 'easy' },
  { id: 8, slug: 'analysis-of-the-environment', title: 'Analysis of the Environment', section: 'Management', difficulty: 'easy' },
  { id: 9, slug: 'scientific-management', title: 'Scientific Management', section: 'Management', difficulty: 'easy' },
  { id: 10, slug: 'planning', title: 'Planning', section: 'Management', difficulty: 'easy' },
  { id: 11, slug: 'organisational-structures', title: 'Organisational Structures', section: 'Management', difficulty: 'easy' },
  { id: 12, slug: 'corporate-social-responsibility', title: 'Corporate Social Responsibility', section: 'Management', difficulty: 'easy' },

  // MEDIUM
  { id: 13, slug: 'elasticities-of-demand-and-supply', title: 'Elasticities of Demand and Supply', section: 'Microeconomics', difficulty: 'medium' },
  { id: 14, slug: 'consumer-choice-and-demand-decisions', title: 'Consumer Choice and Demand Decisions', section: 'Microeconomics', difficulty: 'medium' },
  { id: 15, slug: 'costs-and-supply', title: 'Costs and Supply', section: 'Microeconomics', difficulty: 'medium' },
  { id: 16, slug: 'labour-market', title: 'Labour Market', section: 'Microeconomics', difficulty: 'medium' },
  { id: 17, slug: 'government-spending-and-revenue', title: 'Government Spending and Revenue', section: 'Macroeconomics', difficulty: 'medium' },
  { id: 18, slug: 'fiscal-policy-and-foreign-trade', title: 'Fiscal Policy and Foreign Trade', section: 'Macroeconomics', difficulty: 'medium' },
  { id: 19, slug: 'interest-rates-and-monetary-transmission', title: 'Interest Rates and Monetary Transmission', section: 'Macroeconomics', difficulty: 'medium' },
  { id: 20, slug: 'bureaucracy-and-organisation-theory', title: 'Bureaucracy and Organisation Theory', section: 'Management', difficulty: 'medium' },
  { id: 21, slug: 'decision-making', title: 'Decision Making', section: 'Management', difficulty: 'medium' },
  { id: 22, slug: 'organisation-as-a-system', title: 'Organisation as a System', section: 'Management', difficulty: 'medium' },
  { id: 23, slug: 'organisational-culture', title: 'Organisational Culture', section: 'Management', difficulty: 'medium' },
  { id: 24, slug: 'leadership', title: 'Leadership', section: 'Management', difficulty: 'medium' },
  { id: 25, slug: 'motivation', title: 'Motivation', section: 'Management', difficulty: 'medium' },
  { id: 26, slug: 'human-resource-management', title: 'Human Resource Management', section: 'Management', difficulty: 'medium' },
  { id: 27, slug: 'marketing', title: 'Marketing', section: 'Management', difficulty: 'medium' },
  { id: 28, slug: 'operations-management', title: 'Operations Management', section: 'Management', difficulty: 'medium' },

  // HARD
  { id: 29, slug: 'perfect-competition-and-pure-monopoly', title: 'Perfect Competition and Pure Monopoly', section: 'Microeconomics', difficulty: 'hard' },
  { id: 30, slug: 'market-structure-and-imperfect-competition', title: 'Market Structure and Imperfect Competition', section: 'Microeconomics', difficulty: 'hard' },
  { id: 31, slug: 'factor-markets-and-income-distribution', title: 'Factor Markets and Income Distribution', section: 'Microeconomics', difficulty: 'hard' },
  { id: 32, slug: 'risk-and-information', title: 'Risk and Information', section: 'Microeconomics', difficulty: 'hard' },
  { id: 33, slug: 'welfare-economics', title: 'Welfare Economics', section: 'Microeconomics', difficulty: 'hard' },
  { id: 34, slug: 'monetary-and-fiscal-policy', title: 'Monetary and Fiscal Policy', section: 'Macroeconomics', difficulty: 'hard' },
  { id: 35, slug: 'aggregate-supply-prices-and-adjustment-to-shocks', title: 'Aggregate Supply, Prices and Adjustment to Shocks', section: 'Macroeconomics', difficulty: 'hard' },
  { id: 36, slug: 'planning-and-control', title: 'Planning and Control', section: 'Management', difficulty: 'hard' },
  { id: 37, slug: 'entrepreneurship-innovation-and-business-models', title: 'Entrepreneurship, Innovation and Business Models', section: 'Management', difficulty: 'hard' },
  { id: 38, slug: 'internationalisation-and-international-management', title: 'Internationalisation and International Management', section: 'Management', difficulty: 'hard' },
];

// Topic content is registered explicitly in ./topics/index.ts — import a new
// topic's JSON file there and add it to the exported array to make it appear.
const topicsBySlug = new Map<string, Topic>();
for (const topic of topicContents) {
  if (topic.slug) {
    topicsBySlug.set(topic.slug, topic);
  }
}

function placeholderTopic(entry: SyllabusEntry): Topic {
  return {
    id: entry.id,
    slug: entry.slug,
    title: entry.title,
    section: entry.section,
    difficulty: entry.difficulty,
    status: 'not_started',
    simpleExplanation: '',
    realLifeExample: '',
    whyItMatters: '',
    vocabulary: [],
    coreConcepts: [],
    formalDefinition: '',
    goldenSentences: [],
    quickSummary: '',
    memoryBox: [],
    commonMistakes: [],
    examFacts: [],
    formulas: [],
    questions: [],
  };
}

/** Returns true if a topic JSON file has real content beyond the template. */
export function hasContent(topic: Topic): boolean {
  return topic.simpleExplanation.trim().length > 0;
}

/** All 38 topics, in syllabus order, merging real JSON content where available. */
export function getAllTopics(): Topic[] {
  return syllabus
    .slice()
    .sort((a, b) => a.id - b.id)
    .map((entry) => topicsBySlug.get(entry.slug) ?? placeholderTopic(entry));
}

/** A single topic by slug, or undefined if the slug is not in the syllabus. */
export function getTopicBySlug(slug: string): Topic | undefined {
  const entry = syllabus.find((e) => e.slug === slug);
  if (!entry) return undefined;
  return topicsBySlug.get(entry.slug) ?? placeholderTopic(entry);
}
