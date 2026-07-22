import { useEffect, useMemo, useState } from 'react';
import type { Topic } from '../types/topic';
import { isQuestionCorrect } from '../utils/quiz';
import { recordQuestionResult, touchTopicActivity } from '../utils/progress';
import { collectVocabularyCard, completeTopicLesson, recordLessonQuestion } from '../utils/pixelProgress';
import PixelModalShell from './PixelModalShell';

interface PixelDialogueProps {
  topic: Topic;
  onClose: () => void;
}

type Step =
  | { kind: 'intro' }
  | { kind: 'text'; title: string; page: string }
  | { kind: 'vocab' }
  | { kind: 'question' }
  | { kind: 'reward' };

function splitIntoPages(text: string): string[] {
  const lines = text.split('\n');
  const pages: string[] = [];
  let current: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (line === '') {
      if (current.length) {
        pages.push(current.join('\n'));
        current = [];
      }
      continue;
    }
    current.push(line);
  }
  if (current.length) pages.push(current.join('\n'));
  return pages;
}

function renderPage(page: string) {
  const lines = page.split('\n');
  const isBulletBlock = lines.every((l) => l.startsWith('- '));
  if (isBulletBlock) {
    return (
      <ul className="list-disc list-inside space-y-1">
        {lines.map((l, i) => (
          <li key={i}>{l.slice(2)}</li>
        ))}
      </ul>
    );
  }
  return <p className="whitespace-pre-line">{page}</p>;
}

export default function PixelDialogue({ topic, onClose }: PixelDialogueProps) {
  const steps = useMemo<Step[]>(() => {
    const explanationPages = splitIntoPages(topic.simpleExplanation).map(
      (page): Step => ({ kind: 'text', title: 'Simple Explanation', page }),
    );
    const examplePages = splitIntoPages(topic.realLifeExample).map(
      (page): Step => ({ kind: 'text', title: 'Real-Life Example', page }),
    );
    return [{ kind: 'intro' }, ...explanationPages, ...examplePages, { kind: 'vocab' }, { kind: 'question' }, { kind: 'reward' }];
  }, [topic]);

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | boolean | null>(null);
  const [answered, setAnswered] = useState(false);

  const step = steps[stepIndex];
  const vocabItem = topic.vocabulary[0];
  const lessonQuestion =
    topic.questions.find((q) => q.type === 'multiple_choice') ??
    topic.questions.find((q) => q.type === 'true_false') ??
    topic.questions.find((q) => q.type === 'scenario') ??
    topic.questions[0];

  useEffect(() => {
    if (step.kind === 'vocab' && vocabItem) {
      collectVocabularyCard(`${topic.slug}::${vocabItem.term}`);
    }
    if (step.kind === 'reward') {
      completeTopicLesson(topic.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  function next() {
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  }

  function answerQuestion(value: string | boolean) {
    if (answered) return;
    setSelectedAnswer(value);
    setAnswered(true);
    const correct = isQuestionCorrect(lessonQuestion, value);
    recordLessonQuestion(correct);
    touchTopicActivity(topic.id);
    recordQuestionResult(topic.id, topic.slug, topic.title, lessonQuestion.id, lessonQuestion.question, correct);
  }

  const isCorrect = answered ? isQuestionCorrect(lessonQuestion, selectedAnswer ?? undefined) : null;

  const footer =
    step.kind === 'question' ? (
      answered && (
        <button onClick={next} className="pixel-btn border-amber-900 bg-blue-500 text-white px-4 py-1.5">
          Continue ▶
        </button>
      )
    ) : step.kind === 'reward' ? (
      <button onClick={onClose} className="pixel-btn border-amber-900 bg-green-600 text-white px-4 py-1.5">
        Return to Campus
      </button>
    ) : (
      <button onClick={next} className="pixel-btn border-amber-900 bg-blue-500 text-white px-4 py-1.5">
        Continue ▶
      </button>
    );

  return (
    <PixelModalShell
      title="👩‍🏫 Professor"
      subtitle={`${topic.title} · ${topic.difficulty.charAt(0).toUpperCase()}${topic.difficulty.slice(1)}`}
      onClose={onClose}
      footer={footer}
    >
      <div className="space-y-4 text-sm min-h-[220px]">
        {step.kind === 'intro' && (
            <div className="space-y-3">
              <p>Ready to learn about "{topic.title}"?</p>
              <p className="italic text-amber-800">
                Think about it for a second before we dive in — you might already know more than you think.
              </p>
            </div>
          )}

          {step.kind === 'text' && (
            <div className="space-y-2">
              <p className="font-bold uppercase text-xs tracking-wide text-amber-700">{step.title}</p>
              {renderPage(step.page)}
            </div>
          )}

          {step.kind === 'vocab' && vocabItem && (
            <div className="space-y-2">
              <p className="font-bold uppercase text-xs tracking-wide text-amber-700">New Word Unlocked! 📗</p>
              <p className="text-lg font-bold">{vocabItem.term}</p>
              <p>{vocabItem.definition}</p>
              <p className="italic text-amber-700">{vocabItem.example}</p>
              <p className="text-xs text-green-700 font-bold">Card added to your inventory. +5 XP</p>
            </div>
          )}

          {step.kind === 'question' && (
            <div className="space-y-3">
              <p className="font-bold uppercase text-xs tracking-wide text-amber-700">Quick Check</p>
              {'scenario' in lessonQuestion && (
                <p className="italic bg-amber-100 border border-amber-300 rounded p-2">{lessonQuestion.scenario}</p>
              )}
              <p className="font-medium">{lessonQuestion.question}</p>

              {lessonQuestion.type === 'true_false' ? (
                <div className="flex gap-2">
                  {[true, false].map((option) => (
                    <button
                      key={String(option)}
                      disabled={answered}
                      onClick={() => answerQuestion(option)}
                      className={`pixel-btn border-amber-900 px-3 py-1.5 ${
                        answered && selectedAnswer === option
                          ? isCorrect
                            ? 'bg-green-200'
                            : 'bg-red-200'
                          : 'bg-white hover:bg-amber-100'
                      }`}
                    >
                      {option ? 'True' : 'False'}
                    </button>
                  ))}
                </div>
              ) : 'options' in lessonQuestion ? (
                <div className="space-y-1.5">
                  {lessonQuestion.options.map((option) => (
                    <button
                      key={option}
                      disabled={answered}
                      onClick={() => answerQuestion(option)}
                      className={`pixel-btn block w-full text-left border-amber-900 px-3 py-1.5 ${
                        answered && selectedAnswer === option
                          ? isCorrect
                            ? 'bg-green-200'
                            : 'bg-red-200'
                          : 'bg-white hover:bg-amber-100'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  disabled={answered}
                  onClick={() => answerQuestion('acknowledged')}
                  className="pixel-btn border-amber-900 bg-white px-3 py-1.5 hover:bg-amber-100"
                >
                  Got it — show me the answer
                </button>
              )}

              {answered && (
                <p className={`text-xs font-bold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                  {isCorrect ? 'Correct! ' : 'Not quite. '}
                  {'explanation' in lessonQuestion
                    ? lessonQuestion.explanation
                    : 'sampleAnswer' in lessonQuestion
                      ? lessonQuestion.sampleAnswer
                      : ''}
                </p>
              )}
            </div>
          )}

          {step.kind === 'reward' && (
            <div className="space-y-2 text-center py-4">
              <p className="text-2xl pixel-bob">🎉</p>
              <p className="font-bold">Lesson Complete!</p>
              <p className="text-sm">You earned +15 XP and ⭐ +1 star for finishing this topic.</p>
              <p className="text-xs text-amber-700">Come back any time — the professor remembers you.</p>
            </div>
          )}
      </div>
    </PixelModalShell>
  );
}
