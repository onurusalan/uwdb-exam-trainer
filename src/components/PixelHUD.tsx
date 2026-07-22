import { Link } from 'react-router-dom';
import { getRank } from '../utils/pixelWorld';
import type { PixelState } from '../utils/pixelProgress';

export type PixelPanel = 'inventory' | 'quest' | 'achievements' | 'boss' | 'minigames';

interface PixelHUDProps {
  state: PixelState;
  onOpenPanel: (panel: PixelPanel) => void;
}

export default function PixelHUD({ state, onOpenPanel }: PixelHUDProps) {
  const rank = getRank(state.xp);

  return (
    <div className="pixel-border border-amber-900 bg-amber-50 px-3 py-2 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
      <Link
        to="/"
        className="pixel-btn border-amber-900 bg-amber-200 px-2 py-1 text-amber-900 font-bold hover:bg-amber-300"
      >
        &larr; Exit
      </Link>

      <div className="flex flex-col min-w-[140px]">
        <span className="font-bold text-amber-900">
          {rank.name} &middot; {state.xp} XP
        </span>
        <div className="h-2 w-36 bg-amber-200 border-2 border-amber-900 overflow-hidden">
          <div className="h-full bg-green-500" style={{ width: `${Math.round(rank.progress * 100)}%` }} />
        </div>
      </div>

      <span className="text-amber-900 font-bold">🪙 {state.coins}</span>
      <span className="text-amber-900 font-bold">⭐ {state.stars}</span>

      <div className="flex-1" />

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onOpenPanel('inventory')}
          className="pixel-btn border-amber-900 bg-white px-2 py-1 text-amber-900 hover:bg-amber-100"
        >
          🎒 Inventory
        </button>
        <button
          onClick={() => onOpenPanel('quest')}
          className="pixel-btn border-amber-900 bg-white px-2 py-1 text-amber-900 hover:bg-amber-100"
        >
          📅 Daily Quest
        </button>
        <button
          onClick={() => onOpenPanel('achievements')}
          className="pixel-btn border-amber-900 bg-white px-2 py-1 text-amber-900 hover:bg-amber-100"
        >
          🏆 Achievements
        </button>
        <button
          onClick={() => onOpenPanel('boss')}
          className="pixel-btn border-amber-900 bg-white px-2 py-1 text-amber-900 hover:bg-amber-100"
        >
          ⚔️ Boss Exam
        </button>
        <button
          onClick={() => onOpenPanel('minigames')}
          className="pixel-btn border-amber-900 bg-white px-2 py-1 text-amber-900 hover:bg-amber-100"
        >
          🎮 Mini-Games
        </button>
      </div>
    </div>
  );
}
