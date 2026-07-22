import type { Topic } from '../types/topic';
import type { PixelState } from '../utils/pixelProgress';
import PixelModalShell from './PixelModalShell';

interface PixelBuildingInteriorProps {
  title: string;
  icon: string;
  topics: Topic[];
  visitedTopicIds: PixelState['visitedTopicIds'];
  onSelectTopic: (topic: Topic) => void;
  onClose: () => void;
}

export default function PixelBuildingInterior({
  title,
  icon,
  topics,
  visitedTopicIds,
  onSelectTopic,
  onClose,
}: PixelBuildingInteriorProps) {
  return (
    <PixelModalShell title={`${icon} ${title}`} onClose={onClose}>
      <p className="text-xs text-amber-700 mb-3">
        Each professor teaches one topic. Talk to one to start a short lesson.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {topics.map((topic) => {
          const visited = visitedTopicIds.includes(topic.id);
          const hasContent = topic.simpleExplanation.trim().length > 0;
          return (
            <button
              key={topic.id}
              disabled={!hasContent}
              onClick={() => onSelectTopic(topic)}
              className={`pixel-btn text-left border-amber-900 px-3 py-2 text-sm ${
                hasContent ? 'bg-white hover:bg-amber-100' : 'bg-gray-100 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">👩‍🏫 {topic.title}</span>
                {visited && <span className="text-green-600 text-xs">✔ met</span>}
              </div>
              <span className="text-xs text-amber-700 capitalize">{topic.difficulty}</span>
              {!hasContent && <span className="block text-xs italic text-gray-400">Coming soon</span>}
            </button>
          );
        })}
      </div>
    </PixelModalShell>
  );
}
