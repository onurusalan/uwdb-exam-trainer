import { useEffect, useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getTopicBySlug, hasContent } from '../data/syllabus';
import { applyProgressToTopics, markTopicCompleted, markTopicInProgress, useProgress } from '../utils/progress';
import TopicView from '../components/TopicView';
import Flashcards from '../components/Flashcards';

export default function TopicPage() {
  const { slug = '' } = useParams();
  const baseTopic = useMemo(() => getTopicBySlug(slug), [slug]);
  const progress = useProgress();
  const topic = useMemo(() => {
    if (!baseTopic) return undefined;
    return applyProgressToTopics([baseTopic], progress)[0];
  }, [baseTopic, progress]);

  useEffect(() => {
    if (topic && hasContent(topic) && topic.status === 'not_started') {
      markTopicInProgress(topic.id);
    }
  }, [topic]);

  if (!topic) {
    return <Navigate to="/" replace />;
  }

  const contentReady = hasContent(topic);

  return (
    <div className="space-y-10 pb-10">
      <Link to="/" className="text-sm text-gray-500 hover:text-gray-700">
        &larr; Back to dashboard
      </Link>

      <TopicView topic={topic} />

      {!contentReady ? (
        <p className="text-sm text-gray-400 italic">
          Content for this topic hasn't been added yet. Add a JSON file in src/data/topics to unlock it.
        </p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-gray-900">Flashcards</h2>
            <Flashcards topic={topic} />
          </section>

          <section className="space-y-3 border-t border-gray-200 pt-6">
            <h2 className="text-lg font-semibold text-gray-900">Games</h2>
            <p className="text-sm text-gray-500">
              Prefer to learn by playing? Practice this topic's vocabulary with a game.
            </p>
            <Link
              to={`/topic/${topic.slug}/games`}
              className="inline-block px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700"
            >
              Play a Game
            </Link>
          </section>

          <section className="space-y-3 border-t border-gray-200 pt-6">
            <h2 className="text-lg font-semibold text-gray-900">Quiz</h2>
            <p className="text-sm text-gray-500">
              Test yourself on this topic's questions, then mark it complete.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/topic/${topic.slug}/quiz`}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Start Quiz
              </Link>
              {topic.status !== 'completed' && (
                <button
                  onClick={() => markTopicCompleted(topic.id)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Mark as Completed
                </button>
              )}
              {topic.status === 'completed' && (
                <span className="text-sm text-green-600 font-medium">This topic is marked as completed.</span>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
