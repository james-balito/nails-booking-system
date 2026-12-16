export const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]";

export const fieldCls =
  "w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30";

export const labelCls = "mb-2 block text-sm font-semibold text-gray-300";

export const headerButton = `inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-50 ${ring}`;
export const control = "rounded-xl border border-white/10 bg-black text-sm text-white focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30";

// For form inputs
export const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-base text-white placeholder:text-gray-600 transition-colors hover:border-white/20 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30";

export const labelClass = "mb-1.5 block text-sm font-medium text-gray-300";
export const statusTone = (s: string) =>
  s === "pending"
    ? "border-yellow-500/50 text-yellow-400"
    : s === "confirmed"
      ? "border-emerald-500/50 text-emerald-400"
      : s === "completed"
        ? "border-blue-500/50 text-blue-400"
        : "border-red-500/50 text-red-400";

// Booking Status 
export const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending": return "pr-2 bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    case "confirmed": return "px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "completed": return "px-3 py-1.5 bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "cancelled": return "px-3 py-1.5 bg-red-500/10 text-red-400 border-red-500/20";
    default: return "bg-gray-500/10 text-gray-400 border-gray-500/20";
  }
};


export const cleanIg = (value?: string | null) =>
  (value ?? "").trim().replace(/^@+/, "");