import type { ReactNode } from 'react';
import type { Topic } from '../types/topic';
import VocabularyTable from './VocabularyTable';
import GoldenSentences from './GoldenSentences';
import MemoryBox from './MemoryBox';

const DIFFICULTY_STYLES: Record<Topic['difficulty'], string> = {
  easy: 'bg-green-100 text-green-800 border-green-300',
  medium: 'bg-orange-100 text-orange-800 border-orange-300',
  hard: 'bg-red-100 text-red-800 border-red-300',
};

interface TopicViewProps {
  topic: Topic;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

type TextBlock = { type: 'p'; text: string } | { type: 'ul'; items: string[] };

/**
 * Renders narrative fields written as short, conversational lines. A blank
 * line separates blocks; lines starting with "- " become a bullet list,
 * everything else renders as its own short paragraph.
 */
function FormattedText({ text }: { text: string }) {
  const blocks: TextBlock[] = [];
  let bullets: string[] = [];

  function flushBullets() {
    if (bullets.length > 0) {
      blocks.push({ type: 'ul', items: bullets });
      bullets = [];
    }
  }

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (line === '') {
      flushBullets();
      continue;
    }
    if (line.startsWith('- ')) {
      bullets.push(line.slice(2));
    } else {
      flushBullets();
      blocks.push({ type: 'p', text: line });
    }
  }
  flushBullets();

  return (
    <div className="space-y-2">
      {blocks.map((block, index) =>
        block.type === 'ul' ? (
          <ul key={index} className="list-disc list-inside space-y-1 text-gray-700">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="text-gray-700 leading-relaxed">
            {block.text}
          </p>
        ),
      )}
    </div>
  );
}

export default function TopicView({ topic }: TopicViewProps) {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>Topic {topic.id}</span>
          <span>&middot;</span>
          <span>{topic.section}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-gray-900">{topic.title}</h1>
          <span className={`text-xs px-2 py-1 rounded-full border capitalize ${DIFFICULTY_STYLES[topic.difficulty]}`}>
            {topic.difficulty}
          </span>
        </div>
      </header>

      {topic.simpleExplanation && (
        <Section title="Simple Explanation">
          <FormattedText text={topic.simpleExplanation} />
        </Section>
      )}

      {topic.realLifeExample && (
        <Section title="Real-Life Example">
          <FormattedText text={topic.realLifeExample} />
        </Section>
      )}

      {topic.whyItMatters && (
        <Section title="Why It Matters">
          <FormattedText text={topic.whyItMatters} />
        </Section>
      )}

      {topic.vocabulary.length > 0 && (
        <Section title="Vocabulary">
          <VocabularyTable items={topic.vocabulary} />
        </Section>
      )}

      {topic.coreConcepts.length > 0 && (
        <Section title="Core Concepts">
          <dl className="space-y-3">
            {topic.coreConcepts.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-3">
                <dt className="font-medium text-gray-900">{item.concept}</dt>
                <dd className="text-sm text-gray-600 mt-1">{item.explanation}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {topic.formalDefinition && (
        <Section title="Formal Definition">
          <p className="text-gray-700 leading-relaxed italic border-l-4 border-gray-300 pl-4">
            {topic.formalDefinition}
          </p>
        </Section>
      )}

      {topic.formulas.length > 0 && (
        <Section title="Formulas">
          <div className="space-y-3">
            {topic.formulas.map((formula, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <p className="font-medium text-gray-900">{formula.name}</p>
                <p className="font-mono text-sm text-blue-700 mt-1">{formula.formula}</p>
                <p className="text-sm text-gray-600 mt-1">{formula.explanation}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {topic.goldenSentences.length > 0 && (
        <Section title="Golden Sentences">
          <GoldenSentences sentences={topic.goldenSentences} />
        </Section>
      )}

      {topic.quickSummary && (
        <Section title="Quick Summary">
          <FormattedText text={topic.quickSummary} />
        </Section>
      )}

      {topic.examFacts.length > 0 && (
        <Section title="Exam Facts">
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            {topic.examFacts.map((fact, index) => (
              <li key={index}>{fact}</li>
            ))}
          </ul>
        </Section>
      )}

      {topic.commonMistakes.length > 0 && (
        <Section title="Common Mistakes">
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            {topic.commonMistakes.map((mistake, index) => (
              <li key={index}>{mistake}</li>
            ))}
          </ul>
        </Section>
      )}

      {topic.memoryBox.length > 0 && (
        <Section title="Memory Box">
          <MemoryBox items={topic.memoryBox} />
        </Section>
      )}
    </div>
  );
}
