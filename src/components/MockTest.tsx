import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Difficulty, Topic } from '../types/topic';
import { generateMockTestQuestions, isQuestionCorrect, type MockQuestion } from '../utils/quiz';
import { recordMockTestResult, recordQuestionResult, recordQuizAttempt, useProgress } from '../utils/progress';

interface MockTestProps {
  topics: Topic[];
}

type AnswerValue = string | boolean;

interface TopicBreakdown {
  topicId: number;
  topicTitle: string;
  topicSlug: string;
  score: number;
  total: number;
}

interface Results {
  score: number;
  total: number;
  byDifficulty: Record<Difficulty, { score: number; total: number }>;
  byTopic: TopicBreakdown[];
}

function questionKey(q: MockQuestion): string {
  return `${q.topicSlug}::${q.question.id}`;
}

export default function MockTest({ topics }: MockTestProps) {
  const [testKey, setTestKey] = useState(0);
  const questions = useMemo(() => generateMockTestQuestions(topics), [topics, testKey]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [results, setResults] = useState<Results | null>(null);
  const progress = useProgress();
  const best = progress.mockTestResult;

  if (questions.length === 0) {
    return <p className="text-sm text-gray-500 italic">No content available yet to build a mock test.</p>;
  }

  function restart() {
    setTestKey((k) => k + 1);
    setIndex(0);
    setAnswers({});
    setResults(null);
  }

  if (results) {
    const allWeak = results.byTopic
      .filter((t) => t.total > 0 && t.score / t.total < 0.5)
      .sort((a, b) => a.score / a.total - b.score / b.total);
    const weakest = allWeak.slice(0, 15);
    const remainingWeakCount = allWeak.length - weakest.length;

    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-1">
          <h2 className="text-xl font-semibold text-gray-900">
            Score: {results.score} / {results.total}
          </h2>
          {best && (
            <p className="text-sm text-gray-500">
              Best mock test score: {best.bestScore} / {best.totalQuestions} ({best.attemptsCount} attempt
              {best.attemptsCount === 1 ? '' : 's'})
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {(['easy', 'medium', 'hard'] as const).map((level) => (
            <div key={level} className="border border-gray-200 rounded-lg bg-white p-4">
              <p className="text-xs uppercase text-gray-400 mb-1">{level}</p>
              <p className="text-lg font-medium text-gray-900">
                {results.byDifficulty[level].score} / {results.byDifficulty[level].total}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <h3 className="font-medium text-gray-900">Topics to revisit</h3>
          {weakest.length === 0 ? (
            <p className="text-sm text-gray-500">No especially weak topics this time — nice work.</p>
          ) : (
            <ul className="space-y-1">
              {weakest.map((t) => (
                <li key={t.topicId}>
                  <Link to={`/topic/${t.topicSlug}`} className="text-sm text-red-600 hover:underline">
                    {t.topicTitle} — {t.score}/{t.total}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {remainingWeakCount > 0 && (
            <p className="text-xs text-gray-400">and {remainingWeakCount} more topic{remainingWeakCount === 1 ? '' : 's'} below 50% — see the Review page for the full picture.</p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={restart}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
          >
            Take Again
          </button>
          <Link
            to="/review"
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Review Wrong Answers
          </Link>
        </div>
      </div>
    );
  }

  const current = questions[index];
  const q = current.question;
  const currentAnswer = answers[questionKey(current)];
  const answeredCount = Object.keys(answers).length;

  function setAnswer(value: AnswerValue) {
    setAnswers((prev) => ({ ...prev, [questionKey(current)]: value }));
  }

  function goTo(next: number) {
    setIndex(Math.max(0, Math.min(questions.length - 1, next)));
  }

  function finishTest() {
    const byDifficulty: Record<Difficulty, { score: number; total: number }> = {
      easy: { score: 0, total: 0 },
      medium: { score: 0, total: 0 },
      hard: { score: 0, total: 0 },
    };
    const topicScores = new Map<number, TopicBreakdown>();
    let score = 0;

    for (const item of questions) {
      const userAnswer = answers[questionKey(item)];
      const correct = isQuestionCorrect(item.question, userAnswer);
      if (correct) score += 1;

      byDifficulty[item.difficulty].total += 1;
      if (correct) byDifficulty[item.difficulty].score += 1;

      if (!topicScores.has(item.topicId)) {
        topicScores.set(item.topicId, {
          topicId: item.topicId,
          topicTitle: item.topicTitle,
          topicSlug: item.topicSlug,
          score: 0,
          total: 0,
        });
      }
      const topicEntry = topicScores.get(item.topicId)!;
      topicEntry.total += 1;
      if (correct) topicEntry.score += 1;

      recordQuestionResult(
        item.topicId,
        item.topicSlug,
        item.topicTitle,
        item.question.id,
        item.question.question,
        correct,
      );
    }

    for (const entry of topicScores.values()) {
      recordQuizAttempt(entry.topicId, entry.score, entry.total);
    }
    recordMockTestResult(score, questions.length);

    setResults({ score, total: questions.length, byDifficulty, byTopic: Array.from(topicScores.values()) });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <span>{current.topicTitle}</span>
        <span>
          Answered: {answeredCount}/{questions.length}
        </span>
      </div>

      <div className="w-full h-1.5 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full bg-blue-600"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="border border-gray-200 rounded-xl bg-white p-6 space-y-4">
        {q.type === 'scenario' && (
          <p className="text-sm text-gray-600 italic bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            {q.scenario}
          </p>
        )}
        <p className="font-medium text-gray-900">{q.question}</p>

        {q.type === 'multiple_choice' && (
          <div className="space-y-2">
            {q.options.map((option) => (
              <label
                key={option}
                className={`flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer ${
                  currentAnswer === option ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name={questionKey(current)}
                  checked={currentAnswer === option}
                  onChange={() => setAnswer(option)}
                />
                {option}
              </label>
            ))}
          </div>
        )}

        {q.type === 'scenario' && (
          <div className="space-y-2">
            {q.options.map((option) => (
              <label
                key={option}
                className={`flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer ${
                  currentAnswer === option ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name={questionKey(current)}
                  checked={currentAnswer === option}
                  onChange={() => setAnswer(option)}
                />
                {option}
              </label>
            ))}
          </div>
        )}

        {q.type === 'true_false' && (
          <div className="flex gap-2">
            {[true, false].map((option) => (
              <button
                key={String(option)}
                type="button"
                onClick={() => setAnswer(option)}
                className={`px-4 py-2 rounded-lg border text-sm font-medium ${
                  currentAnswer === option ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600'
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
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            placeholder="Type your answer..."
          />
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
        >
          Previous
        </button>
        {index < questions.length - 1 && (
          <button
            onClick={() => goTo(index + 1)}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            Next
          </button>
        )}
        <button
          onClick={finishTest}
          className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700"
        >
          Finish Test
        </button>
      </div>
    </div>
  );
}
