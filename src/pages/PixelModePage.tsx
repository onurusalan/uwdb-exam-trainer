import { useEffect, useMemo, useState } from 'react';
import type { Topic } from '../types/topic';
import { getAllTopics, hasContent } from '../data/syllabus';
import {
  type BuildingKind,
  type ChestDef,
  type CrystalDef,
  type StoneDef,
  getEconomicsTopics,
  getManagementTopics,
} from '../utils/pixelWorld';
import {
  checkSubjectAchievements,
  collectCrystal,
  ensureDailyLogin,
  openChest,
  usePixelState,
  viewStone,
} from '../utils/pixelProgress';
import { isQuestionCorrect } from '../utils/quiz';
import PixelHUD, { type PixelPanel } from '../components/PixelHUD';
import PixelCampusMap from '../components/PixelCampusMap';
import PixelBuildingInterior from '../components/PixelBuildingInterior';
import PixelDialogue from '../components/PixelDialogue';
import PixelInventory from '../components/PixelInventory';
import PixelDailyQuest from '../components/PixelDailyQuest';
import PixelAchievements from '../components/PixelAchievements';
import PixelBossExam from '../components/PixelBossExam';
import PixelMiniGames from '../components/PixelMiniGames';
import PixelModalShell from '../components/PixelModalShell';

export default function PixelModePage() {
  const allTopics = useMemo(() => getAllTopics().filter(hasContent), []);
  const economicsTopics = useMemo(() => getEconomicsTopics(allTopics), [allTopics]);
  const managementTopics = useMemo(() => getManagementTopics(allTopics), [allTopics]);
  const state = usePixelState();

  const [activeBuilding, setActiveBuilding] = useState<'economics' | 'management' | null>(null);
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [activePanel, setActivePanel] = useState<PixelPanel | null>(null);
  const [activeChest, setActiveChest] = useState<ChestDef | null>(null);
  const [activeCrystal, setActiveCrystal] = useState<CrystalDef | null>(null);
  const [activeStone, setActiveStone] = useState<StoneDef | null>(null);

  useEffect(() => {
    ensureDailyLogin();
  }, []);

  useEffect(() => {
    checkSubjectAchievements(
      economicsTopics.map((t) => t.id),
      managementTopics.map((t) => t.id),
    );
  }, [economicsTopics, managementTopics, state.visitedTopicIds]);

  useEffect(() => {
    if (activeCrystal) collectCrystal(activeCrystal.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCrystal]);

  useEffect(() => {
    if (activeStone) viewStone(activeStone.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStone]);

  function handleEnterBuilding(kind: BuildingKind) {
    if (kind === 'library') setActivePanel('inventory');
    else if (kind === 'cafe') setActivePanel('quest');
    else setActiveBuilding(kind);
  }

  const suspended = Boolean(activeBuilding || activeTopic || activePanel || activeChest || activeCrystal || activeStone);

  return (
    <div className="pixel-mode space-y-4">
      <PixelHUD state={state} onOpenPanel={setActivePanel} />

      <div className="flex justify-center">
        <PixelCampusMap
          topics={allTopics}
          onEnterBuilding={handleEnterBuilding}
          onOpenChest={setActiveChest}
          onOpenCrystal={setActiveCrystal}
          onOpenStone={setActiveStone}
          suspended={suspended}
        />
      </div>

      {activeBuilding === 'economics' && (
        <PixelBuildingInterior
          title="Economics Building"
          icon="🏛"
          topics={economicsTopics}
          visitedTopicIds={state.visitedTopicIds}
          onSelectTopic={(topic) => {
            setActiveBuilding(null);
            setActiveTopic(topic);
          }}
          onClose={() => setActiveBuilding(null)}
        />
      )}

      {activeBuilding === 'management' && (
        <PixelBuildingInterior
          title="Management Building"
          icon="🏢"
          topics={managementTopics}
          visitedTopicIds={state.visitedTopicIds}
          onSelectTopic={(topic) => {
            setActiveBuilding(null);
            setActiveTopic(topic);
          }}
          onClose={() => setActiveBuilding(null)}
        />
      )}

      {activeTopic && <PixelDialogue topic={activeTopic} onClose={() => setActiveTopic(null)} />}

      {activePanel === 'inventory' && <PixelInventory topics={allTopics} state={state} onClose={() => setActivePanel(null)} />}
      {activePanel === 'quest' && <PixelDailyQuest state={state} onClose={() => setActivePanel(null)} />}
      {activePanel === 'achievements' && <PixelAchievements state={state} onClose={() => setActivePanel(null)} />}
      {activePanel === 'boss' && <PixelBossExam topics={allTopics} state={state} onClose={() => setActivePanel(null)} />}
      {activePanel === 'minigames' && <PixelMiniGames topics={allTopics} onClose={() => setActivePanel(null)} />}

      {activeChest && <ChestModal chest={activeChest} onClose={() => setActiveChest(null)} />}
      {activeCrystal && <CrystalModal crystal={activeCrystal} onClose={() => setActiveCrystal(null)} />}
      {activeStone && <StoneModal stone={activeStone} onClose={() => setActiveStone(null)} />}
    </div>
  );
}

function ChestModal({ chest, onClose }: { chest: ChestDef; onClose: () => void }) {
  const [answer, setAnswer] = useState<string | boolean | null>(null);
  const [answered, setAnswered] = useState(false);
  const q = chest.question;
  const correct = answered ? isQuestionCorrect(q, answer ?? undefined) : null;

  function submit(value: string | boolean) {
    if (answered) return;
    setAnswer(value);
    setAnswered(true);
    openChest(chest.id, isQuestionCorrect(q, value));
  }

  return (
    <PixelModalShell title="🎁 Treasure Chest" onClose={onClose} maxWidth="max-w-lg">
      <p className="text-xs text-amber-700 mb-2">{chest.topicTitle}</p>
      {'scenario' in q && <p className="italic bg-amber-100 border border-amber-300 rounded p-2 mb-2 text-sm">{q.scenario}</p>}
      <p className="font-medium text-sm mb-2">{q.question}</p>

      {q.type === 'true_false' && (
        <div className="flex gap-2">
          {[true, false].map((opt) => (
            <button
              key={String(opt)}
              disabled={answered}
              onClick={() => submit(opt)}
              className={`pixel-btn border-amber-900 px-3 py-1.5 text-sm ${
                answered && answer === opt ? (correct ? 'bg-green-200' : 'bg-red-200') : 'bg-white hover:bg-amber-100'
              }`}
            >
              {opt ? 'True' : 'False'}
            </button>
          ))}
        </div>
      )}

      {'options' in q && (
        <div className="space-y-1.5">
          {q.options.map((opt) => (
            <button
              key={opt}
              disabled={answered}
              onClick={() => submit(opt)}
              className={`pixel-btn block w-full text-left border-amber-900 px-3 py-1.5 text-sm ${
                answered && answer === opt ? (correct ? 'bg-green-200' : 'bg-red-200') : 'bg-white hover:bg-amber-100'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {!('options' in q) && q.type !== 'true_false' && (
        <button
          disabled={answered}
          onClick={() => submit('acknowledged')}
          className="pixel-btn border-amber-900 bg-white px-3 py-1.5 text-sm"
        >
          Reveal Answer
        </button>
      )}

      {answered && (
        <div className="mt-3 space-y-2">
          <p className={`text-xs font-bold ${correct ? 'text-green-700' : 'text-red-700'}`}>
            {correct ? 'Correct! You found the treasure! ' : 'Not quite. '}
            {'explanation' in q ? q.explanation : 'sampleAnswer' in q ? q.sampleAnswer : ''}
          </p>
          {correct && <p className="text-xs text-amber-700">+20 XP &middot; +20 🪙 &middot; +1 ⭐</p>}
          <button onClick={onClose} className="pixel-btn border-amber-900 bg-green-500 text-white px-3 py-1.5 text-sm">
            Continue
          </button>
        </div>
      )}
    </PixelModalShell>
  );
}

function CrystalModal({ crystal, onClose }: { crystal: CrystalDef; onClose: () => void }) {
  return (
    <PixelModalShell title="💎 Memory Crystal" onClose={onClose} maxWidth="max-w-md">
      <p className="text-xs text-amber-700 mb-2">{crystal.topicTitle}</p>
      <p className="font-bold text-purple-800">{crystal.fact}</p>
      <p className="text-xs text-green-700 mt-2 font-bold">Permanently unlocked! +25 XP</p>
      <button onClick={onClose} className="pixel-btn border-amber-900 bg-green-500 text-white px-3 py-1.5 text-sm mt-3">
        Continue
      </button>
    </PixelModalShell>
  );
}

function StoneModal({ stone, onClose }: { stone: StoneDef; onClose: () => void }) {
  return (
    <PixelModalShell title="🔮 Formula Stone" onClose={onClose} maxWidth="max-w-md">
      <p className="text-xs text-amber-700 mb-2">{stone.topicTitle}</p>
      <p className="font-bold text-blue-800">{stone.name}</p>
      <p className="font-mono text-blue-700 my-1">{stone.formula}</p>
      <p className="text-sm">{stone.explanation}</p>
      <p className="text-xs text-green-700 mt-2 font-bold">+15 XP</p>
      <button onClick={onClose} className="pixel-btn border-amber-900 bg-green-500 text-white px-3 py-1.5 text-sm mt-3">
        Continue
      </button>
    </PixelModalShell>
  );
}
