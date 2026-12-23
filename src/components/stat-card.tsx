import { ring } from "@/utils/tokens";

export default function StatCard({ label, value, hint, accent, onClick }: {
  label: string; value: number; hint: string; accent?: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition-all hover:border-[#FF007F]/60 sm:p-5 ${ring} ${
        accent ? "border-[#FF007F]/30 bg-[#FF007F]/10" : "border-white/10 bg-[#1A1A1A]"
      }`}
    >
      <p className="text-sm font-semibold text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-bold sm:text-3xl ${accent && value > 0 ? "text-[#FF007F]" : "text-white"}`}>{value}</p>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
    </button>
  );
}