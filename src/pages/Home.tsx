import { useMemo, useState } from 'react';
import { getAllTopics } from '../data/syllabus';
import { applyProgressToTopics, useProgress, type QuizAttempt } from '../utils/progress';
import Dashboard from '../components/Dashboard';
import TopicCard from '../components/TopicCard';
import type { Difficulty, Topic } from '../types/topic';

const GROUPS: { key: Difficulty; label: string }[] = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];

export default function Home() {
  const topics = useMemo(() => getAllTopics(), []);
  const progress = useProgress();
  const effectiveTopics = useMemo(() => applyProgressToTopics(topics, progress), [topics, progress]);
  const [search, setSearch] = useState('');

  const filteredTopics = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return effectiveTopics;
    return effectiveTopics.filter(
      (topic) => topic.title.toLowerCase().includes(query) || topic.section.toLowerCase().includes(query),
    );
  }, [effectiveTopics, search]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Dashboard</h1>
        <p className="text-sm text-gray-500">Track your progress across all 38 exam topics.</p>
      </div>

      <Dashboard topics={effectiveTopics} />

      <div className="space-y-1">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search topics by title or section..."
          className="w-full sm:w-96 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
        />
      </div>

      <div className="space-y-8">
        {GROUPS.map((group) => {
          const groupTopics = filteredTopics.filter((t) => t.difficulty === group.key);
          if (groupTopics.length === 0) return null;
          return (
            <TopicGroup
              key={group.key}
              label={group.label}
              topics={groupTopics}
              quizAttempts={progress.quizAttempts}
            />
          );
        })}
        {filteredTopics.length === 0 && (
          <p className="text-sm text-gray-500">No topics match "{search}".</p>
        )}
      </div>
    </div>
  );
}

function TopicGroup({
  label,
  topics,
  quizAttempts,
}: {
  label: string;
  topics: Topic[];
  quizAttempts: Record<number, QuizAttempt>;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">{label}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} quizAttempt={quizAttempts[topic.id]} />
        ))}
      </div>
    </section>
  );
}
