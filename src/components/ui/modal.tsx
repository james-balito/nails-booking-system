import { useEffect } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
    label:string;
    onClose: () => void;
    size?: string;
    children: React.ReactNode;
}

export default function Modal({ label, onClose, size = "max-w-md", children }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[9999] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative max-h-[92dvh] w-full ${size} overflow-y-auto rounded-t-3xl border border-white/10 bg-[#1A1A1A] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl animate-in slide-in-from-bottom-8 duration-200 sm:rounded-2xl sm:p-6 sm:slide-in-from-bottom-0 sm:zoom-in-95`}>
        {children}
      </div>
    </div>,
    document.body
  );
}