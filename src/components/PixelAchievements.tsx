import { ACHIEVEMENTS } from '../utils/pixelWorld';
import type { PixelState } from '../utils/pixelProgress';
import PixelModalShell from './PixelModalShell';

interface PixelAchievementsProps {
  state: PixelState;
  onClose: () => void;
}

export default function PixelAchievements({ state, onClose }: PixelAchievementsProps) {
  return (
    <PixelModalShell title="🌳 Park — Achievement Board" onClose={onClose} maxWidth="max-w-lg">
      <div className="space-y-2">
        {ACHIEVEMENTS.map((achievement) => {
          const unlocked = state.achievements.includes(achievement.id);
          return (
            <div
              key={achievement.id}
              className={`pixel-border p-2 flex items-center gap-3 ${
                unlocked ? 'border-amber-400 bg-white' : 'border-gray-300 bg-gray-100 opacity-60'
              }`}
            >
              <span className="text-2xl">{unlocked ? achievement.icon : '🔒'}</span>
              <div>
                <p className="font-bold text-sm">{achievement.label}</p>
                <p className="text-xs text-amber-700">{achievement.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </PixelModalShell>
  );
}
