import { useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getTopicBySlug, hasContent } from '../data/syllabus';
import WordScramble from '../components/WordScramble';

export default function ScramblePage() {
  const { slug = '' } = useParams();
  const topic = useMemo(() => getTopicBySlug(slug), [slug]);

  if (!topic || !hasContent(topic)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-6 pb-10">
      <Link to={`/topic/${topic.slug}/games`} className="text-sm text-gray-500 hover:text-gray-700">
        &larr; Back to games
      </Link>
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{topic.title} &mdash; Word Scramble</h1>
        <p className="text-sm text-gray-500">Rebuild each term from its scrambled letters.</p>
      </div>
      <WordScramble topic={topic} />
    </div>
  );
}
