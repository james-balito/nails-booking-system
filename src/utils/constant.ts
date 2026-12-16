export const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]";

export const fieldCls =
  "w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30";

export const labelCls = "mb-2 block text-sm font-semibold text-gray-300";

export const btnPrimary = `inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF007F] text-white font-bold hover:bg-[#ff1a8c] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${ring}`;

export const btnGhost = `inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 text-white font-semibold hover:bg-white/5 active:scale-[0.98] transition-all ${ring}`;

export const headerButton = `inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-50 ${ring}`;

export const control = "rounded-xl border border-white/10 bg-black text-sm text-white focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30";

export const badgeCls =
  "grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-[#FF007F] px-1 text-xs font-bold";

export const igCls =
  "w-full text-sm bg-black border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white placeholder:text-gray-600 transition-colors focus:outline-none focus:border-[#FF007F] focus:ring-2 focus:ring-[#FF007F]/30";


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

import {
  X,
  AlertTriangle,
  Info,
  Check,
  Plus,
  ChevronDown,
  Search,
  Sparkles,
  Eraser,
  Palette,
  Images,
  Upload,
  Minimize2,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

export const ICON_BY_NAME: Record<string, LucideIcon> = {
  close: X,
  alert: AlertTriangle,
  info: Info,
  check: Check,
  plus: Plus,
  chevron: ChevronDown,
  search: Search,
  sparkles: Sparkles,
  eraser: Eraser,
  palette: Palette,
  gallery: Images,
  upload: Upload,
  minimize: Minimize2,
  sliders: SlidersHorizontal,
};

export type IconName = keyof typeof ICON_BY_NAME;