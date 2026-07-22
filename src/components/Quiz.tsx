import { useState } from 'react';
import type { Question, Topic } from '../types/topic';
import { checkShortDefinitionAnswer, isQuestionCorrect } from '../utils/quiz';
import { recordQuestionResult, recordQuizAttempt } from '../utils/progress';

interface QuizProps {
  topic: Topic;
  onFinish?: (score: number, total: number) => void;
}

type AnswerValue = string | boolean;

export default function Quiz({ topic, onFinish }: QuizProps) {
  const questions = topic.questions;
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return <p className="text-sm text-gray-500 italic">No quiz questions available for this topic yet.</p>;
  }

  function setAnswer(questionId: string, value: AnswerValue) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function handleSubmit() {
    let score = 0;
    for (const question of questions) {
      const correct = isQuestionCorrect(question, answers[question.id]);
      if (correct) score += 1;
      recordQuestionResult(topic.id, topic.slug, topic.title, question.id, question.question, correct);
    }
    recordQuizAttempt(topic.id, score, questions.length);
    setSubmitted(true);
    onFinish?.(score, questions.length);
  }

  const score = submitted ? questions.filter((q) => isQuestionCorrect(q, answers[q.id])).length : 0;
  const allAnswered = questions.every((q) => answers[q.id] !== undefined && answers[q.id] !== '');

  return (
    <div className="space-y-8">
      {questions.map((question, qIndex) => (
        <QuestionBlock
          key={question.id}
          index={qIndex}
          question={question}
          value={answers[question.id]}
          submitted={submitted}
          onChange={(value) => setAnswer(question.id, value)}
        />
      ))}

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={!allAnswered}
          className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Submit Quiz
        </button>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="font-medium text-gray-900">
            Score: {score} / {questions.length}
          </p>
        </div>
      )}
    </div>
  );
}

interface QuestionBlockProps {
  index: number;
  question: Question;
  value: AnswerValue | undefined;
  submitted: boolean;
  onChange: (value: AnswerValue) => void;
}

function QuestionBlock({ index, question, value, submitted, onChange }: QuestionBlockProps) {
  const correct = submitted ? isQuestionCorrect(question, value) : null;

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      {question.type === 'scenario' && (
        <p className="text-sm text-gray-600 italic bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-3">
          {question.scenario}
        </p>
      )}

      <p className="font-medium text-gray-900 mb-3">
        {index + 1}. {question.question}
      </p>

      {question.type === 'multiple_choice' && (
        <div className="space-y-2">
          {question.options.map((option) => (
            <label
              key={option}
              className={`flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer ${
                submitted && option === question.correctAnswer
                  ? 'border-green-400 bg-green-50'
                  : submitted && option === value && option !== question.correctAnswer
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name={question.id}
                checked={value === option}
                disabled={submitted}
                onChange={() => onChange(option)}
              />
              {option}
            </label>
          ))}
        </div>
      )}

      {question.type === 'scenario' && (
        <div className="space-y-2">
          {question.options.map((option) => (
            <label
              key={option}
              className={`flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer ${
                submitted && option === question.correctAnswer
                  ? 'border-green-400 bg-green-50'
                  : submitted && option === value && option !== question.correctAnswer
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name={question.id}
                checked={value === option}
                disabled={submitted}
                onChange={() => onChange(option)}
              />
              {option}
            </label>
          ))}
        </div>
      )}

      {question.type === 'true_false' && (
        <div className="flex gap-2">
          {[true, false].map((option) => (
            <button
              key={String(option)}
              type="button"
              disabled={submitted}
              onClick={() => onChange(option)}
              className={`px-4 py-2 rounded-lg border text-sm font-medium ${
                submitted && option === question.correctAnswer
                  ? 'border-green-400 bg-green-50 text-green-700'
                  : value === option
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 text-gray-600'
              }`}
            >
              {option ? 'True' : 'False'}
            </button>
          ))}
        </div>
      )}

      {(question.type === 'short_definition' || question.type === 'conceptual') && (
        <div className="space-y-2">
          <textarea
            value={typeof value === 'string' ? value : ''}
            disabled={submitted}
            onChange={(e) => onChange(e.target.value)}
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
            placeholder="Type your answer..."
          />
          {submitted && (
            <div className="text-sm space-y-1">
              <p className="text-gray-500 italic">Sample answer: {question.sampleAnswer}</p>
              <KeywordFeedback answer={typeof value === 'string' ? value : ''} keywords={question.keywords} />
            </div>
          )}
        </div>
      )}

      {submitted && 'explanation' in question && question.explanation && (
        <p className={`mt-3 text-sm ${correct ? 'text-green-700' : 'text-red-600'}`}>
          {correct ? 'Correct. ' : 'Incorrect. '}
          {question.explanation}
        </p>
      )}
    </div>
  );
}

function KeywordFeedback({ answer, keywords }: { answer: string; keywords: string[] }) {
  if (keywords.length === 0) return null;
  const { matchedKeywords, missedKeywords } = checkShortDefinitionAnswer(answer, keywords);
  return (
    <p className="text-gray-500">
      Keywords found: {matchedKeywords.length > 0 ? matchedKeywords.join(', ') : 'none'}
      {missedKeywords.length > 0 && <> &middot; Missing: {missedKeywords.join(', ')}</>}
    </p>
  );
}
