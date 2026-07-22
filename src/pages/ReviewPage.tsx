import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getAllTopics } from '../data/syllabus';
import { applyProgressToTopics, getSmartReviewSuggestions, getWeakTopics, useProgress } from '../utils/progress';
import { generateFlashcards } from '../utils/quiz';

export default function ReviewPage() {
  const topics = useMemo(() => getAllTopics(), []);
  const progress = useProgress();
  const effectiveTopics = useMemo(() => applyProgressToTopics(topics, progress), [topics, progress]);
  const weakTopics = getWeakTopics(effectiveTopics, progress);
  const dueForReview = useMemo(
    () => getSmartReviewSuggestions(effectiveTopics, progress),
    [effectiveTopics, progress],
  );

  const wrongQuestions = useMemo(
    () => Object.values(progress.wrongQuestions).sort((a, b) => b.timesWrong - a.timesWrong),
    [progress.wrongQuestions],
  );

  const notKnownVocabulary = useMemo(() => {
    const rows: { topicTitle: string; topicSlug: string; term: string; definition: string }[] = [];
    for (const topic of effectiveTopics) {
      const cards = generateFlashcards(topic).filter((c) => c.type === 'vocabulary');
      for (const card of cards) {
        const state = progress.flashcards[card.id];
        if (state && !state.known) {
          const vocabItem = topic.vocabulary.find((v) => v.term === card.front);
          rows.push({
            topicTitle: topic.title,
            topicSlug: topic.slug,
            term: card.front,
            definition: vocabItem?.definition ?? '',
          });
        }
      }
    }
    return rows;
  }, [effectiveTopics, progress.flashcards]);

  const sentencesToMemorize = useMemo(() => {
    const rows: { topicTitle: string; topicSlug: string; sentence: string }[] = [];
    for (const topic of effectiveTopics) {
      const cards = generateFlashcards(topic).filter((c) => c.type === 'golden_sentence');
      for (const card of cards) {
        const state = progress.flashcards[card.id];
        if (state && !state.known) {
          rows.push({ topicTitle: topic.title, topicSlug: topic.slug, sentence: card.back });
        }
      }
    }
    return rows;
  }, [effectiveTopics, progress.flashcards]);

  return (
    <div className="space-y-10 pb-10">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Review</h1>
        <p className="text-sm text-gray-500">Everything you should revisit before the exam.</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Due for Review</h2>
        <p className="text-sm text-gray-500">
          A simple spaced-repetition queue — topics you've studied before, ranked by how overdue they are for
          another look. Weaker quiz scores bring a topic back sooner.
        </p>
        {dueForReview.length === 0 ? (
          <p className="text-sm text-gray-500">
            Nothing due yet. Study a few topics and come back later to see this list fill in.
          </p>
        ) : (
          <ul className="space-y-2">
            {dueForReview.map((item) => (
              <li
                key={item.topic.id}
                className="border border-gray-200 rounded-lg p-3 bg-white flex items-start justify-between gap-3"
              >
                <div>
                  <Link to={`/topic/${item.topic.slug}`} className="text-sm font-medium text-gray-900 hover:underline">
                    {item.topic.title}
                  </Link>
                  <p className="text-xs text-gray-500 mt-1">{item.reason}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-orange-600">
                  {item.daysOverdue === 0 ? 'Due today' : `${item.daysOverdue}d overdue`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Weak Topics</h2>
        {weakTopics.length === 0 ? (
          <p className="text-sm text-gray-500">No weak topics yet.</p>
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
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Wrong Questions</h2>
        {wrongQuestions.length === 0 ? (
          <p className="text-sm text-gray-500">No wrong answers recorded yet.</p>
        ) : (
          <ul className="space-y-2">
            {wrongQuestions.map((entry) => (
              <li key={`${entry.topicSlug}::${entry.questionId}`} className="border border-gray-200 rounded-lg p-3 bg-white">
                <p className="text-sm text-gray-900">{entry.question}</p>
                <p className="text-xs text-gray-500 mt-1">
                  <Link to={`/topic/${entry.topicSlug}`} className="hover:underline">
                    {entry.topicTitle}
                  </Link>{' '}
                  &middot; missed {entry.timesWrong} time{entry.timesWrong === 1 ? '' : 's'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Vocabulary Marked as Not Known</h2>
        {notKnownVocabulary.length === 0 ? (
          <p className="text-sm text-gray-500">Nothing here yet. Review flashcards to populate this list.</p>
        ) : (
          <ul className="space-y-2">
            {notKnownVocabulary.map((row, index) => (
              <li key={index} className="border border-gray-200 rounded-lg p-3 bg-white">
                <p className="text-sm font-medium text-gray-900">{row.term}</p>
                <p className="text-sm text-gray-600">{row.definition}</p>
                <Link to={`/topic/${row.topicSlug}`} className="text-xs text-gray-400 hover:underline">
                  {row.topicTitle}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Golden Sentences to Memorize</h2>
        {sentencesToMemorize.length === 0 ? (
          <p className="text-sm text-gray-500">Nothing here yet.</p>
        ) : (
          <ul className="space-y-2">
            {sentencesToMemorize.map((row, index) => (
              <li key={index} className="border-l-4 border-blue-400 bg-blue-50 px-4 py-2">
                <p className="text-gray-800 text-sm">{row.sentence}</p>
                <Link to={`/topic/${row.topicSlug}`} className="text-xs text-gray-400 hover:underline">
                  {row.topicTitle}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
