interface MemoryBoxProps {
  items: string[];
}

export default function MemoryBox({ items }: MemoryBoxProps) {
  if (items.length === 0) return null;

  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {items.map((item, index) => (
        <li key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 text-sm text-gray-800">
          {item}
        </li>
      ))}
    </ul>
  );
}
