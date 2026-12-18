export function ChipGroup({ label, items }: { label: string; items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-gray-400 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs sm:text-sm text-white"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
