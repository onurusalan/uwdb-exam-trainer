import { useMemo, useState } from 'react';
import type { Topic } from '../types/topic';
import { buildBossChapters } from '../utils/pixelWorld';
import { generateMockTestQuestions, isQuestionCorrect, type MockQuestion } from '../utils/quiz';
import { clearBossChapter, type PixelState } from '../utils/pixelProgress';
import PixelModalShell from './PixelModalShell';

interface PixelBossExamProps {
  topics: Topic[];
  state: PixelState;
  onClose: () => void;
}

const QUESTIONS_PER_EXAM = 10;
const PASS_RATIO = 0.7;

type AnswerValue = string | boolean;

export default function PixelBossExam({ topics, state, onClose }: PixelBossExamProps) {
  const chapters = useMemo(() => buildBossChapters(topics), [topics]);
  const [activeChapter, setActiveChapter] = useState<number | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [finalScore, setFinalScore] = useState<{ score: number; total: number } | null>(null);

  const questions = useMemo<MockQuestion[]>(() => {
    if (activeChapter === null) return [];
    return generateMockTestQuestions(chapters[activeChapter], QUESTIONS_PER_EXAM);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChapter, attemptKey]);

  function isUnlocked(chapterIndex: number): boolean {
    return chapterIndex === 0 || state.bossChaptersCleared.includes(chapterIndex - 1);
  }

  function startChapter(chapterIndex: number) {
    setActiveChapter(chapterIndex);
    setAttemptKey((k) => k + 1);
    setIndex(0);
    setAnswers({});
    setFinalScore(null);
  }

  function keyFor(q: MockQuestion) {
    return `${q.topicSlug}::${q.question.id}`;
  }

  function setAnswer(value: AnswerValue) {
    setAnswers((prev) => ({ ...prev, [keyFor(questions[index])]: value }));
  }

  function finish() {
    let score = 0;
    for (const q of questions) {
      if (isQuestionCorrect(q.question, answers[keyFor(q)])) score += 1;
    }
    setFinalScore({ score, total: questions.length });
    if (activeChapter !== null && questions.length > 0 && score / questions.length >= PASS_RATIO) {
      clearBossChapter(activeChapter);
    }
  }

  // Results screen
  if (finalScore) {
    const passed = finalScore.total > 0 && finalScore.score / finalScore.total >= PASS_RATIO;
    return (
      <PixelModalShell onClose={onClose} title="⚔️ Boss Exam Results">
        <div className="text-center space-y-3 py-4">
          <p className="text-3xl">{passed ? '🏆' : '📚'}</p>
          <p className="font-bold text-lg">
            Score: {finalScore.score} / {finalScore.total}
          </p>
          <p className={`font-bold ${passed ? 'text-green-700' : 'text-red-700'}`}>
            {passed ? 'You passed! The next chapter is unlocked.' : `You need ${Math.ceil(PASS_RATIO * 100)}% to pass. Study up and try again.`}
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              onClick={() => activeChapter !== null && startChapter(activeChapter)}
              className="pixel-btn border-amber-900 bg-white px-3 py-1.5 text-sm hover:bg-amber-100"
            >
              Retry
            </button>
            <button
              onClick={() => setActiveChapter(null)}
              className="pixel-btn border-amber-900 bg-amber-300 px-3 py-1.5 text-sm hover:bg-amber-400"
            >
              Back to Chapters
            </button>
          </div>
        </div>
      </PixelModalShell>
    );
  }

  // In-progress exam
  if (activeChapter !== null && questions.length > 0) {
    const current = questions[index];
    const q = current.question;
    const currentAnswer = answers[keyFor(current)];

    return (
      <PixelModalShell onClose={onClose} title={`⚔️ Boss Exam — Chapter ${activeChapter + 1}`}>
        <div className="space-y-3">
          <p className="text-xs text-amber-700">
            Question {index + 1} of {questions.length} &middot; {current.topicTitle}
          </p>

          {q.type === 'scenario' && (
            <p className="italic bg-amber-100 border border-amber-300 rounded p-2 text-sm">{q.scenario}</p>
          )}
          <p className="font-medium text-sm">{q.question}</p>

          {(q.type === 'multiple_choice' || q.type === 'scenario') && (
            <div className="space-y-1.5">
              {q.options.map((option) => (
                <button
                  key={option}
                  onClick={() => setAnswer(option)}
                  className={`pixel-btn block w-full text-left border-amber-900 px-3 py-1.5 text-sm ${
                    currentAnswer === option ? 'bg-blue-200' : 'bg-white hover:bg-amber-100'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {q.type === 'true_false' && (
            <div className="flex gap-2">
              {[true, false].map((option) => (
                <button
                  key={String(option)}
                  onClick={() => setAnswer(option)}
                  className={`pixel-btn border-amber-900 px-3 py-1.5 text-sm ${
                    currentAnswer === option ? 'bg-blue-200' : 'bg-white hover:bg-amber-100'
                  }`}
                >
                  {option ? 'True' : 'False'}
                </button>
              ))}
            </div>
          )}

          {(q.type === 'short_definition' || q.type === 'conceptual') && (
            <textarea
              value={typeof currentAnswer === 'string' ? currentAnswer : ''}
              onChange={(e) => setAnswer(e.target.value)}
              rows={3}
              className="w-full border-2 border-amber-900 px-2 py-1 text-sm"
              placeholder="Type your answer..."
            />
          )}

          <div className="flex gap-2 pt-2">
            <button
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="pixel-btn border-amber-900 bg-white px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            {index < questions.length - 1 ? (
              <button
                onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="pixel-btn border-amber-900 bg-blue-400 text-white px-3 py-1.5 text-sm"
              >
                Next
              </button>
            ) : (
              <button onClick={finish} className="pixel-btn border-amber-900 bg-green-500 text-white px-3 py-1.5 text-sm">
                Finish Exam
              </button>
            )}
          </div>
        </div>
      </PixelModalShell>
    );
  }

  // Chapter select screen
  return (
    <PixelModalShell onClose={onClose} title="⚔️ Boss Exam Chapters">
      <p className="text-xs text-amber-700 mb-3">
        Every 5 topics form a chapter. Score {Math.round(PASS_RATIO * 100)}% or higher to unlock the next one.
      </p>
      <div className="space-y-2">
        {chapters.map((chapterTopics, i) => {
          const unlocked = isUnlocked(i);
          const cleared = state.bossChaptersCleared.includes(i);
          return (
            <button
              key={i}
              disabled={!unlocked}
              onClick={() => startChapter(i)}
              className={`pixel-btn block w-full text-left border-amber-900 px-3 py-2 text-sm ${
                !unlocked ? 'bg-gray-100 opacity-50 cursor-not-allowed' : cleared ? 'bg-green-100' : 'bg-white hover:bg-amber-100'
              }`}
            >
              <span className="font-bold">
                {unlocked ? (cleared ? '✅' : '⚔️') : '🔒'} Chapter {i + 1}
              </span>{' '}
              <span className="text-xs text-amber-700">
                ({chapterTopics[0].title} &hellip; {chapterTopics[chapterTopics.length - 1].title})
              </span>
            </button>
          );
        })}
      </div>
    </PixelModalShell>
  );
}
