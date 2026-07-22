import { Link } from 'react-router-dom';
import type { Topic } from '../types/topic';
import type { QuizAttempt } from '../utils/progress';

const DIFFICULTY_STYLES: Record<Topic['difficulty'], string> = {
  easy: 'bg-green-100 text-green-800 border-green-300',
  medium: 'bg-orange-100 text-orange-800 border-orange-300',
  hard: 'bg-red-100 text-red-800 border-red-300',
};

const STATUS_LABEL: Record<Topic['status'], string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};

const STATUS_STYLES: Record<Topic['status'], string> = {
  not_started: 'text-gray-400',
  in_progress: 'text-blue-600 font-medium',
  completed: 'text-green-600 font-medium',
};

interface TopicCardProps {
  topic: Topic;
  quizAttempt?: QuizAttempt;
}

export default function TopicCard({ topic, quizAttempt }: TopicCardProps) {
  const contentReady = topic.simpleExplanation.trim().length > 0;

  return (
    <Link
      to={contentReady ? `/topic/${topic.slug}` : '#'}
      aria-disabled={!contentReady}
      onClick={(event) => {
        if (!contentReady) event.preventDefault();
      }}
      className={`block rounded-lg border p-4 transition ${
        contentReady
          ? 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
          : 'border-dashed border-gray-200 bg-gray-50 cursor-not-allowed opacity-70'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-gray-400 mb-1">Topic {topic.id}</p>
          <h3 className="font-medium text-gray-900">{topic.title}</h3>
          <p className="text-sm text-gray-500">{topic.section}</p>
        </div>
        <span className={`shrink-0 text-xs px-2 py-1 rounded-full border capitalize ${DIFFICULTY_STYLES[topic.difficulty]}`}>
          {topic.difficulty}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className={STATUS_STYLES[topic.status]}>{STATUS_LABEL[topic.status]}</span>
        {quizAttempt && (
          <span className="text-gray-500">
            Quiz: {quizAttempt.score}/{quizAttempt.total}
          </span>
        )}
        {!contentReady && <span className="text-gray-400 italic">Content coming soon</span>}
      </div>
    </Link>
  );
}
