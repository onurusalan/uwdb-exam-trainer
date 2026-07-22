import { useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getTopicBySlug, hasContent } from '../data/syllabus';

const GAMES = [
  {
    key: 'match',
    title: 'Match Game',
    description: 'Match each vocabulary term to its definition. Fewer moves and less time is better.',
    accent: 'border-purple-200',
  },
  {
    key: 'speed',
    title: 'Speed Round',
    description: 'Decide true or false on rapid-fire definitions before your lives or time run out.',
    accent: 'border-orange-200',
  },
  {
    key: 'scramble',
    title: 'Word Scramble',
    description: "Read the definition, then rebuild the term from its scrambled letters.",
    accent: 'border-teal-200',
  },
] as const;

export default function GamesHubPage() {
  const { slug = '' } = useParams();
  const topic = useMemo(() => getTopicBySlug(slug), [slug]);

  if (!topic || !hasContent(topic)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-6 pb-10">
      <Link to={`/topic/${topic.slug}`} className="text-sm text-gray-500 hover:text-gray-700">
        &larr; Back to {topic.title}
      </Link>
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{topic.title} &mdash; Games</h1>
        <p className="text-sm text-gray-500">Pick a game to practice this topic's vocabulary.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {GAMES.map((game) => (
          <Link
            key={game.key}
            to={`/topic/${topic.slug}/games/${game.key}`}
            className={`block rounded-lg border-2 ${game.accent} bg-white p-4 hover:shadow-sm transition`}
          >
            <h2 className="font-medium text-gray-900 mb-1">{game.title}</h2>
            <p className="text-sm text-gray-500">{game.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
