import { useEffect, useRef } from "react";
import type { IconName } from "@/types/icons";
import { scrollGuard } from "@/utils/scroll-guard";
import { Icon } from "./ui/icon";
import { btnGhost, ring, btnPrimary } from "@/utils/tokens";
import { Portal } from "@/components/ui/portal";

export function ConfirmDialogInner({
  tone = "brand",
  icon,
  title,
  children,
  preview,
  confirmLabel,
  confirmDisabled = false,
  cancelLabel,
  onConfirm,
  onCancel,
  footerAction,
}: {
  tone?: "brand" | "danger";
  icon: IconName;
  title: string;
  children: React.ReactNode;
  preview?: { img: string; label: string; name: string; faded?: boolean };
  confirmLabel: string;
  confirmDisabled?: boolean;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  footerAction?: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const danger = tone === "danger";

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      {...scrollGuard}
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[10001] flex items-end sm:items-center justify-center sm:p-4"
    >
      <div
        className="absolute inset-0 animate-in fade-in duration-200 bg-black/80 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative w-full sm:max-w-md xl:max-w-lg max-h-[92dvh] overflow-y-auto bg-[#1A1A1A] border border-white/10 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 xl:p-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl text-center outline-none animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
      >
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 mx-auto ${
            danger
              ? "bg-red-500/10 text-red-500"
              : "bg-[#FF007F]/10 text-[#FF007F]"
          }`}
        >
          <Icon name={icon} size={28} />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
          {title}
        </h3>
        <div className="text-sm text-gray-400 mb-5 leading-relaxed">
          {children}
        </div>

        {preview && (
          <div className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/10 mb-5 text-left">
            <img
              src={preview.img}
              alt=""
              className={`w-14 h-[4.5rem] sm:w-16 sm:h-20 object-cover rounded-lg shrink-0 ${
                preview.faded ? "opacity-70" : ""
              }`}
            />
            <div className="min-w-0">
              <p
                className={`text-xs font-semibold ${
                  preview.faded ? "text-red-400" : "text-[#FF007F]"
                }`}
              >
                {preview.label}
              </p>
              <p className="text-white font-bold text-sm sm:text-base truncate">
                {preview.name}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3">
          <button
            onClick={onCancel}
            className={`flex-1 py-3 text-sm ${btnGhost}`}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={`flex-1 py-3 text-sm ${
              danger
                ? `rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 active:scale-[0.98] transition-all disabled:cursor-not-allowed disabled:opacity-50 ${ring}`
                : `${btnPrimary} disabled:cursor-not-allowed disabled:opacity-50`
            }`}
          >
            {confirmLabel}
          </button>
        </div>
        {footerAction}
      </div>
    </div>
  );
}

export function ConfirmDialog(props: Parameters<typeof ConfirmDialogInner>[0]) {
  return (
    <Portal>
      <ConfirmDialogInner {...props} />
    </Portal>
  );
}
