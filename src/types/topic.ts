export type Difficulty = 'easy' | 'medium' | 'hard';

export type TopicStatus = 'not_started' | 'in_progress' | 'completed';

export interface VocabularyItem {
  term: string;
  turkish: string;
  definition: string;
  example: string;
}

export interface CoreConcept {
  concept: string;
  explanation: string;
}

export interface Formula {
  name: string;
  formula: string;
  explanation: string;
}

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'short_definition'
  | 'scenario'
  | 'conceptual';

export interface MultipleChoiceQuestion {
  id: string;
  type: 'multiple_choice';
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  type: 'true_false';
  question: string;
  correctAnswer: boolean;
  explanation: string;
}

export interface ShortDefinitionQuestion {
  id: string;
  type: 'short_definition';
  question: string;
  sampleAnswer: string;
  keywords: string[];
}

export interface ScenarioQuestion {
  id: string;
  type: 'scenario';
  scenario: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ConceptualQuestion {
  id: string;
  type: 'conceptual';
  question: string;
  sampleAnswer: string;
  keywords: string[];
}

export type Question =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | ShortDefinitionQuestion
  | ScenarioQuestion
  | ConceptualQuestion;

export interface Topic {
  id: number;
  slug: string;
  title: string;
  section: string;
  difficulty: Difficulty;
  status: TopicStatus;
  simpleExplanation: string;
  realLifeExample: string;
  whyItMatters: string;
  vocabulary: VocabularyItem[];
  coreConcepts: CoreConcept[];
  formalDefinition: string;
  goldenSentences: string[];
  quickSummary: string;
  memoryBox: string[];
  commonMistakes: string[];
  examFacts: string[];
  formulas: Formula[];
  questions: Question[];
}
