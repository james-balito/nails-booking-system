import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Check, Info } from "lucide-react";

export type NoticeTone = "error" | "info" | "success";

export type Notice = {
  tone: NoticeTone;
  title: string;
  message: string;
};

type ToastListener = (notice: Notice | null) => void;

// ── Global store ──

let listeners: ToastListener[] = [];
let currentNotice: Notice | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

const emit = (notice: Notice | null) => {
  currentNotice = notice;
  listeners.forEach((l) => l(notice));
};

export const toast = {
  show(notice: Notice, ms = 3000) {
    if (timer) clearTimeout(timer);
    emit(notice);
    timer = setTimeout(() => emit(null), ms);
  },
  success(title: string, message: string, ms?: number) {
    this.show({ tone: "success", title, message }, ms);
  },
  error(title: string, message: string, ms?: number) {
    this.show({ tone: "error", title, message }, ms);
  },
  info(title: string, message: string, ms?: number) {
    this.show({ tone: "info", title, message }, ms);
  },
};

// ── UI ──

const TONES = {
  error: { border: "border-red-500/30", iconWrap: "bg-red-500/15 text-red-400", Icon: AlertTriangle },
  info: { border: "border-[#FF007F]/40", iconWrap: "bg-[#FF007F]/15 text-[#FF007F]", Icon: Info },
  success: { border: "border-emerald-500/30", iconWrap: "bg-emerald-500/15 text-emerald-400", Icon: Check },
};

function ToastUI({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  const { border, iconWrap, Icon } = TONES[notice.tone];

  return createPortal(
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top,0px)+6rem)] z-[10010] flex justify-center animate-in slide-in-from-top-4 fade-in duration-300 sm:inset-x-6 sm:top-20"
    >
      <div
        className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-[#1A1A1A] px-4 py-3 text-white shadow-2xl sm:w-auto sm:min-w-80 sm:max-w-md sm:items-center sm:px-5 sm:py-4 xl:max-w-lg xl:gap-4 ${border}`}
      >
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 xl:h-10 xl:w-10 ${iconWrap}`}
        >
          <Icon size={18} aria-hidden="true" />
        </div>
        <div className="min-w-0 break-words">
          <p className="text-sm font-bold xl:text-base">{notice.title}</p>
          <p className="text-xs text-gray-400 sm:text-sm">{notice.message}</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ToastContainer() {
  const [notice, setNotice] = useState<Notice | null>(currentNotice);

  useEffect(() => {
    listeners.push(setNotice);
    return () => {
      listeners = listeners.filter((l) => l !== setNotice);
    };
  }, []);

  return <ToastUI notice={notice} />;
}