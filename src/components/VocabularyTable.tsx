import type { VocabularyItem } from '../types/topic';

interface VocabularyTableProps {
  items: VocabularyItem[];
}

export default function VocabularyTable({ items }: VocabularyTableProps) {
  if (items.length === 0) return null;

  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
          <tr>
            <th className="px-4 py-2">Term</th>
            <th className="px-4 py-2">Turkish</th>
            <th className="px-4 py-2">Definition</th>
            <th className="px-4 py-2">Example</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((item) => (
            <tr key={item.term}>
              <td className="px-4 py-2 font-medium text-gray-900 whitespace-nowrap align-top">{item.term}</td>
              <td className="px-4 py-2 text-gray-600 whitespace-nowrap align-top">{item.turkish}</td>
              <td className="px-4 py-2 text-gray-600 align-top">{item.definition}</td>
              <td className="px-4 py-2 text-gray-500 italic align-top">{item.example}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
