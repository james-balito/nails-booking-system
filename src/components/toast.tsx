import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Check, Info } from "lucide-react";
import type { ToastListener, Notice } from "@/types/toast";
import type { ToastContainerProps } from "@/interfaces/toast";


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
  error: {
    border: "border-red-500/30",
    iconWrap: "bg-red-500/15 text-red-400",
    Icon: AlertTriangle,
  },
  info: {
    border: "border-[#FF007F]/40",
    iconWrap: "bg-[#FF007F]/15 text-[#FF007F]",
    Icon: Info,
  },
  success: {
    border: "border-emerald-500/30",
    iconWrap: "bg-emerald-500/15 text-emerald-400",
    Icon: Check,
  },
};

export function ToastUI({ notice }: { notice: Notice | null }) {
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

export default function ToastContainerBooking({
  toasts,
  onClose,
}: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[10000] flex flex-col gap-2 w-[calc(100vw-2rem)] sm:w-auto sm:min-w-[320px] max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        const styles = {
          success: {
            border: "border-emerald-500/50",
            bgIcon: "bg-emerald-500/20",
            iconColor: "#10b981",
          },
          error: {
            border: "border-red-500/50",
            bgIcon: "bg-red-500/20",
            iconColor: "#ef4444",
          },
          warning: {
            border: "border-yellow-500/50",
            bgIcon: "bg-yellow-500/20",
            iconColor: "#eab308",
          },
          info: {
            border: "border-[#FF007F]/50",
            bgIcon: "bg-[#FF007F]/20",
            iconColor: "#FF007F",
          },
        };

        const currentStyle = styles[toast.variant];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-[#1A1A1A] border ${currentStyle.border} text-white px-4 py-3 sm:px-6 sm:py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-300`}
          >
            {/* Icon */}
            {toast.icon && (
              <div
                className={`w-8 h-8 rounded-full ${currentStyle.bgIcon} flex items-center justify-center shrink-0`}
              >
                {toast.icon}
              </div>
            )}

            {/* Text Content */}
            <div className="min-w-0 flex-1">
              {toast.header && (
                <p className="font-bold text-sm leading-tight">
                  {toast.header}
                </p>
              )}
              {toast.description && (
                <p className="text-xs xl:text-sm mt-0.5 text-gray-300">
                  {toast.description}
                </p>
              )}
            </div>

            {/* Close Button */}
            <button
              onClick={() => onClose(toast.id)}
              className="shrink-0 p-1.5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
              aria-label="Close notification"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" x2="6" y1="6" y2="18" />
                <line x1="6" x2="18" y1="6" y2="18" />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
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
