import { useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getTopicBySlug, hasContent } from '../data/syllabus';
import { applyProgressToTopics, useProgress } from '../utils/progress';
import Quiz from '../components/Quiz';

export default function QuizPage() {
  const { slug = '' } = useParams();
  const baseTopic = useMemo(() => getTopicBySlug(slug), [slug]);
  const progress = useProgress();
  const topic = useMemo(() => {
    if (!baseTopic) return undefined;
    return applyProgressToTopics([baseTopic], progress)[0];
  }, [baseTopic, progress]);

  if (!topic || !hasContent(topic)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-6 pb-10">
      <Link to={`/topic/${topic.slug}`} className="text-sm text-gray-500 hover:text-gray-700">
        &larr; Back to {topic.title}
      </Link>
      <h1 className="text-xl font-semibold text-gray-900">{topic.title} &mdash; Quiz</h1>
      <Quiz topic={topic} />
    </div>
  );
}
