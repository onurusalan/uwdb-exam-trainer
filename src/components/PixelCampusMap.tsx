import { useEffect, useMemo, useRef, useState } from 'react';
import type { Topic } from '../types/topic';
import {
  DOOR_TILE_TO_BUILDING,
  GRID_COLS,
  GRID_ROWS,
  MAP_ROWS,
  PLAYER_START,
  buildChestDefs,
  buildCrystalDefs,
  buildStoneDefs,
  isWalkable,
  tileAt,
  type BuildingKind,
  type ChestDef,
  type CrystalDef,
  type StoneDef,
} from '../utils/pixelWorld';
import { usePixelState } from '../utils/pixelProgress';

const TILE = 36;

interface PixelCampusMapProps {
  topics: Topic[];
  onEnterBuilding: (kind: BuildingKind) => void;
  onOpenChest: (chest: ChestDef) => void;
  onOpenCrystal: (crystal: CrystalDef) => void;
  onOpenStone: (stone: StoneDef) => void;
  suspended: boolean;
}

type Direction = 'up' | 'down' | 'left' | 'right';

const TILE_BG: Record<string, string> = {
  '#': 'bg-emerald-900',
  '.': 'bg-emerald-300',
  E: 'bg-sky-700',
  M: 'bg-orange-700',
  L: 'bg-purple-700',
  C: 'bg-rose-700',
  e: 'bg-yellow-200',
  m: 'bg-yellow-200',
  l: 'bg-yellow-200',
  c: 'bg-yellow-200',
};

const DOOR_ICON: Record<string, string> = { e: '🏛', m: '🏢', l: '📚', c: '☕' };

const FACE_OFFSET: Record<Direction, { eyeY: number }> = {
  up: { eyeY: -2 },
  down: { eyeY: 2 },
  left: { eyeY: 0 },
  right: { eyeY: 0 },
};

export default function PixelCampusMap({
  topics,
  onEnterBuilding,
  onOpenChest,
  onOpenCrystal,
  onOpenStone,
  suspended,
}: PixelCampusMapProps) {
  const state = usePixelState();
  const [pos, setPos] = useState(PLAYER_START);
  const [facing, setFacing] = useState<Direction>('down');
  const posRef = useRef(pos);
  posRef.current = pos;

  const chests = useMemo(() => buildChestDefs(topics), [topics]);
  const crystals = useMemo(() => buildCrystalDefs(topics), [topics]);
  const stones = useMemo(() => buildStoneDefs(topics), [topics]);

  const chestMap = useMemo(() => {
    const map = new Map<string, ChestDef>();
    for (const chest of chests) if (!state.openedChestIds.includes(chest.id)) map.set(`${chest.x},${chest.y}`, chest);
    return map;
  }, [chests, state.openedChestIds]);

  const crystalMap = useMemo(() => {
    const map = new Map<string, CrystalDef>();
    for (const crystal of crystals) if (!state.collectedCrystalIds.includes(crystal.id)) map.set(`${crystal.x},${crystal.y}`, crystal);
    return map;
  }, [crystals, state.collectedCrystalIds]);

  const stoneMap = useMemo(() => {
    const map = new Map<string, StoneDef>();
    for (const stone of stones) if (!state.collectedStoneIds.includes(stone.id)) map.set(`${stone.x},${stone.y}`, stone);
    return map;
  }, [stones, state.collectedStoneIds]);

  function move(dx: number, dy: number, dir: Direction) {
    setFacing(dir);
    const next = { x: posRef.current.x + dx, y: posRef.current.y + dy };
    if (!isWalkable(next.x, next.y)) return;
    setPos(next);

    const tile = tileAt(next.x, next.y);
    const building = DOOR_TILE_TO_BUILDING[tile];
    if (building) {
      onEnterBuilding(building);
      return;
    }
    const key = `${next.x},${next.y}`;
    const chest = chestMap.get(key);
    if (chest) {
      onOpenChest(chest);
      return;
    }
    const crystal = crystalMap.get(key);
    if (crystal) {
      onOpenCrystal(crystal);
      return;
    }
    const stone = stoneMap.get(key);
    if (stone) {
      onOpenStone(stone);
    }
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (suspended) return;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          move(0, -1, 'up');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          move(0, 1, 'down');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          move(-1, 0, 'left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          move(1, 0, 'right');
          break;
        default:
          return;
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chestMap, crystalMap, stoneMap, suspended]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="pixel-border border-emerald-950 relative overflow-hidden"
        style={{ width: GRID_COLS * TILE, height: GRID_ROWS * TILE }}
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${GRID_COLS}, ${TILE}px)`, gridTemplateRows: `repeat(${GRID_ROWS}, ${TILE}px)` }}
        >
          {MAP_ROWS.map((row, y) =>
            row.split('').map((tile, x) => {
              const key = `${x},${y}`;
              const chest = chestMap.get(key);
              const crystal = crystalMap.get(key);
              const stone = stoneMap.get(key);
              return (
                <div
                  key={key}
                  className={`flex items-center justify-center text-lg ${TILE_BG[tile] ?? 'bg-emerald-300'} ${
                    tile === '#' ? 'border border-emerald-950/40' : ''
                  }`}
                  style={{ width: TILE, height: TILE }}
                >
                  {DOOR_ICON[tile] && <span>{DOOR_ICON[tile]}</span>}
                  {chest && <span className="pixel-bob">🎁</span>}
                  {crystal && <span className="pixel-sparkle">💎</span>}
                  {stone && <span className="pixel-sparkle">🔮</span>}
                </div>
              );
            }),
          )}
        </div>

        <div
          className="absolute transition-all duration-150 ease-linear flex items-center justify-center"
          style={{ left: pos.x * TILE, top: pos.y * TILE, width: TILE, height: TILE }}
        >
          <div className="pixel-bob w-6 h-7 bg-blue-500 border-2 border-blue-900 rounded-sm relative">
            <div
              className="absolute w-1.5 h-1.5 bg-white rounded-full"
              style={{ left: facing === 'left' ? 1 : 3, top: 4 + FACE_OFFSET[facing].eyeY }}
            />
            <div
              className="absolute w-1.5 h-1.5 bg-white rounded-full"
              style={{ right: facing === 'right' ? 1 : 3, top: 4 + FACE_OFFSET[facing].eyeY }}
            />
          </div>
        </div>
      </div>

      <p className="text-xs text-amber-700 pixel-mode">Arrow keys or WASD to walk. Step onto a door or glowing item to interact.</p>

      <div className="grid grid-cols-3 gap-1 sm:hidden pixel-mode">
        <div />
        <button onClick={() => move(0, -1, 'up')} className="pixel-btn border-amber-900 bg-white px-3 py-2">
          ▲
        </button>
        <div />
        <button onClick={() => move(-1, 0, 'left')} className="pixel-btn border-amber-900 bg-white px-3 py-2">
          ◀
        </button>
        <button onClick={() => move(0, 1, 'down')} className="pixel-btn border-amber-900 bg-white px-3 py-2">
          ▼
        </button>
        <button onClick={() => move(1, 0, 'right')} className="pixel-btn border-amber-900 bg-white px-3 py-2">
          ▶
        </button>
      </div>
    </div>
  );
}
