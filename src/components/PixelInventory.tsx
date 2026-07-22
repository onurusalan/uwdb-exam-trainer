import { useMemo, useState } from 'react';
import type { Topic } from '../types/topic';
import type { PixelState } from '../utils/pixelProgress';
import PixelModalShell from './PixelModalShell';

interface PixelInventoryProps {
  topics: Topic[];
  state: PixelState;
  onClose: () => void;
}

type Tab = 'cards' | 'crystals' | 'stones';

export default function PixelInventory({ topics, state, onClose }: PixelInventoryProps) {
  const [tab, setTab] = useState<Tab>('cards');

  const cardLookup = useMemo(() => {
    const map = new Map<string, { term: string; definition: string; example: string; topicTitle: string }>();
    for (const topic of topics) {
      for (const item of topic.vocabulary) {
        map.set(`${topic.slug}::${item.term}`, {
          term: item.term,
          definition: item.definition,
          example: item.example,
          topicTitle: topic.title,
        });
      }
    }
    return map;
  }, [topics]);

  const topicById = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);

  const cards = state.collectedCardIds.map((id) => ({ id, data: cardLookup.get(id) })).filter((c) => c.data);
  const crystals = state.collectedCrystalIds
    .map((id) => {
      const topicId = Number(id.replace('crystal-', ''));
      const topic = topicById.get(topicId);
      return topic ? { id, topic, fact: topic.memoryBox[0] } : null;
    })
    .filter((c): c is { id: string; topic: Topic; fact: string } => c !== null);
  const stones = state.collectedStoneIds
    .map((id) => {
      const topicId = Number(id.replace('stone-', ''));
      const topic = topicById.get(topicId);
      return topic && topic.formulas[0] ? { id, topic, formula: topic.formulas[0] } : null;
    })
    .filter((s): s is { id: string; topic: Topic; formula: Topic['formulas'][number] } => s !== null);

  return (
    <PixelModalShell title="📚 Library — Your Collection" onClose={onClose}>
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setTab('cards')}
          className={`pixel-btn border-amber-900 px-3 py-1 text-xs ${tab === 'cards' ? 'bg-amber-300' : 'bg-white'}`}
        >
          📗 Vocabulary ({cards.length})
        </button>
        <button
          onClick={() => setTab('crystals')}
          className={`pixel-btn border-amber-900 px-3 py-1 text-xs ${tab === 'crystals' ? 'bg-amber-300' : 'bg-white'}`}
        >
          💎 Crystals ({crystals.length})
        </button>
        <button
          onClick={() => setTab('stones')}
          className={`pixel-btn border-amber-900 px-3 py-1 text-xs ${tab === 'stones' ? 'bg-amber-300' : 'bg-white'}`}
        >
          🔮 Stones ({stones.length})
        </button>
      </div>

      <div className="space-y-2">
        {tab === 'cards' &&
          (cards.length === 0 ? (
            <p className="text-sm text-amber-700">No vocabulary cards yet — talk to a professor to start collecting.</p>
          ) : (
            cards.map(({ id, data }) => (
              <div key={id} className="pixel-border border-amber-300 bg-white p-2 text-sm">
                <p className="font-bold">{data!.term}</p>
                <p>{data!.definition}</p>
                <p className="text-xs text-amber-600">{data!.topicTitle}</p>
              </div>
            ))
          ))}

        {tab === 'crystals' &&
          (crystals.length === 0 ? (
            <p className="text-sm text-amber-700">No memory crystals collected yet — look for glowing spots on the map.</p>
          ) : (
            crystals.map(({ id, topic, fact }) => (
              <div key={id} className="pixel-border border-purple-300 bg-purple-50 p-2 text-sm">
                <p className="font-bold text-purple-800">💎 {fact}</p>
                <p className="text-xs text-purple-500">{topic.title}</p>
              </div>
            ))
          ))}

        {tab === 'stones' &&
          (stones.length === 0 ? (
            <p className="text-sm text-amber-700">No formula stones viewed yet — find the glowing stones outdoors.</p>
          ) : (
            stones.map(({ id, topic, formula }) => (
              <div key={id} className="pixel-border border-blue-300 bg-blue-50 p-2 text-sm">
                <p className="font-bold text-blue-800">{formula.name}</p>
                <p className="font-mono text-blue-700">{formula.formula}</p>
                <p className="text-xs text-blue-600">{formula.explanation}</p>
                <p className="text-xs text-blue-400">{topic.title}</p>
              </div>
            ))
          ))}
      </div>
    </PixelModalShell>
  );
}
