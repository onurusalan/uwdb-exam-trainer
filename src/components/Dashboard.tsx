import { Link } from 'react-router-dom';
import type { Topic } from '../types/topic';
import ProgressBar from './ProgressBar';
import { getDifficultyProgress, getNextRecommendedTopic, getWeakTopics, useProgress } from '../utils/progress';

interface DashboardProps {
  topics: Topic[];
}

export default function Dashboard({ topics }: DashboardProps) {
  const progress = useProgress();
  const difficultyProgress = getDifficultyProgress(topics);
  const completedCount = topics.filter((t) => t.status === 'completed').length;
  const weakTopics = getWeakTopics(topics, progress);
  const nextTopic = getNextRecommendedTopic(topics);

  const totalPercent = topics.length === 0 ? 0 : (completedCount / topics.length) * 100;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border border-gray-200 rounded-xl bg-white p-5 space-y-3 sm:col-span-2">
          <h2 className="font-semibold text-gray-900">Overall Progress</h2>
          <ProgressBar value={totalPercent} colorClassName="bg-blue-600" />
          <p className="text-sm text-gray-500">
            {completedCount} of {topics.length} topics completed
          </p>
        </div>

        <DifficultyCard label="Easy" colorClassName="bg-green-500" stats={difficultyProgress.easy} />
        <DifficultyCard label="Medium" colorClassName="bg-orange-500" stats={difficultyProgress.medium} />
        <DifficultyCard label="Hard" colorClassName="bg-red-500" stats={difficultyProgress.hard} />

        <div className="border border-gray-200 rounded-xl bg-white p-5 space-y-2">
          <h2 className="font-semibold text-gray-900">Next Recommended Topic</h2>
          {nextTopic ? (
            <Link to={`/topic/${nextTopic.slug}`} className="text-blue-600 text-sm font-medium hover:underline">
              {nextTopic.title} &rarr;
            </Link>
          ) : (
            <p className="text-sm text-gray-500">You've completed everything available. More topics are coming soon.</p>
          )}
        </div>
      </div>

      <div className="border border-gray-200 rounded-xl bg-white p-5 space-y-2">
        <h2 className="font-semibold text-gray-900">Weak Topics</h2>
        {weakTopics.length === 0 ? (
          <p className="text-sm text-gray-500">No weak topics yet. Take some quizzes to see this section fill in.</p>
        ) : (
          <ul className="space-y-1">
            {weakTopics.map((topic) => (
              <li key={topic.id}>
                <Link to={`/topic/${topic.slug}`} className="text-sm text-red-600 hover:underline">
                  {topic.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function DifficultyCard({
  label,
  colorClassName,
  stats,
}: {
  label: string;
  colorClassName: string;
  stats: { completed: number; total: number };
}) {
  const percent = stats.total === 0 ? 0 : (stats.completed / stats.total) * 100;
  return (
    <div className="border border-gray-200 rounded-xl bg-white p-5 space-y-3">
      <h2 className="font-semibold text-gray-900">{label}</h2>
      <ProgressBar value={percent} colorClassName={colorClassName} />
      <p className="text-sm text-gray-500">
        {stats.completed} of {stats.total} completed
      </p>
    </div>
  );
}
