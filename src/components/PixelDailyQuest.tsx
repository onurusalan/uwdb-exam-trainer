import type { PixelState } from '../utils/pixelProgress';
import { claimDailyQuest } from '../utils/pixelProgress';
import PixelModalShell from './PixelModalShell';

interface PixelDailyQuestProps {
  state: PixelState;
  onClose: () => void;
}

function ProgressRow({ label, current, goal }: { label: string; current: number; goal: number }) {
  const pct = Math.min(100, Math.round((current / goal) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span>
          {Math.min(current, goal)} / {goal}
        </span>
      </div>
      <div className="h-2 bg-amber-200 border-2 border-amber-900 overflow-hidden">
        <div className="h-full bg-green-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function PixelDailyQuest({ state, onClose }: PixelDailyQuestProps) {
  const { dailyQuestGoals: goals, dailyQuestProgress: progress, dailyQuestClaimed } = state;
  const done =
    progress.cards >= goals.cards && progress.questions >= goals.questions && progress.topics >= goals.topics;

  return (
    <PixelModalShell title="☕ Cafe — Daily Study Quest" onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-4 text-sm">
        <p className="text-xs text-amber-700">Finish today's quest to earn a bonus. It resets every day.</p>

        <ProgressRow label="📗 Collect vocabulary cards" current={progress.cards} goal={goals.cards} />
        <ProgressRow label="❓ Answer questions correctly" current={progress.questions} goal={goals.questions} />
        <ProgressRow label="🎓 Complete a topic lesson" current={progress.topics} goal={goals.topics} />

        <div className="pt-2 border-t-2 border-amber-200">
          {dailyQuestClaimed ? (
            <p className="text-center font-bold text-green-700">✔ Reward claimed — come back tomorrow!</p>
          ) : done ? (
            <button
              onClick={() => claimDailyQuest()}
              className="pixel-btn w-full border-amber-900 bg-green-500 text-white py-2 font-bold"
            >
              Claim Reward: +50 XP, +50 🪙
            </button>
          ) : (
            <p className="text-center text-xs text-amber-600">Keep studying to unlock today's reward.</p>
          )}
        </div>
      </div>
    </PixelModalShell>
  );
}
