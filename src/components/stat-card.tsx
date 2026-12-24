import { ring } from "@/utils/tokens";

export default function StatCard({
  label,
  value,
  hint,
  accent,
  onClick,
  loading,
}: {
  label: string;
  value: number;
  hint?: string;
  accent?: boolean;
  onClick?: () => void;
  loading?: boolean;
}) {
  const cls = `rounded-2xl border p-4 text-left transition-all sm:p-5 ${
    accent ? "border-[#FF007F]/30 bg-[#FF007F]/10" : "border-white/10 bg-[#1A1A1A]"
  } ${onClick ? `hover:border-[#FF007F]/60 active:scale-[0.99] ${ring}` : ""}`;

  const body = (
    <>
      <p className="text-sm font-semibold text-gray-400">{label}</p>
      {loading ? (
        <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-white/10" />
      ) : (
        <p className={`mt-1 text-2xl font-bold sm:text-3xl ${accent && value > 0 ? "text-[#FF007F]" : "text-white"}`}>
          {value}
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </>
  );

  return onClick ? (
    <button onClick={onClick} className={cls}>{body}</button>
  ) : (
    <div className={cls}>{body}</div>
  );
}