import { useMemo } from 'react';
import { getAllTopics } from '../data/syllabus';
import { applyProgressToTopics, useProgress } from '../utils/progress';
import MockTest from '../components/MockTest';

export default function MockTestPage() {
  const topics = useMemo(() => getAllTopics(), []);
  const progress = useProgress();
  const effectiveTopics = useMemo(() => applyProgressToTopics(topics, progress), [topics, progress]);
  const readyTopics = useMemo(
    () => effectiveTopics.filter((t) => t.simpleExplanation.trim().length > 0),
    [effectiveTopics],
  );

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Mock Test</h1>
        <p className="text-sm text-gray-500">
          A full exam covering every available topic, pulling all of each topic's practice questions
          (at least 4-5 per topic). Answer at your own pace, then finish to see your score by difficulty
          and by topic.
        </p>
      </div>
      <MockTest topics={readyTopics} />
    </div>
  );
}
