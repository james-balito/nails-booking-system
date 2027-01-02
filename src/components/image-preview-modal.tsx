import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import MagnifyingImage from "@/components/magnifying-image";
import { Portal } from "@/components/ui/portal";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { ring } from "@/utils/tokens";

export default function ImagePreviewModal({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useLockBodyScroll(true);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  return (
    <Portal>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Image preview: ${alt}`}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            onClose();
          }
        }}
        className="fixed inset-0 z-[10020] flex items-center justify-center p-3 outline-none sm:p-6"
      >
        <button
          type="button"
          aria-label="Close image preview"
          className="absolute inset-0 bg-black/90 backdrop-blur-sm"
          onClick={onClose}
        />
        <section className="relative flex h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
            <p className="min-w-0 truncate text-sm font-semibold text-white">
              {alt}
            </p>
            <button
              type="button"
              aria-label="Close image preview"
              onClick={onClose}
              className={`shrink-0 rounded-lg p-2 text-gray-200 hover:bg-white/10 ${ring}`}
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </header>
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black/40 p-3 sm:p-6">
            <MagnifyingImage
              src={src}
              alt={alt}
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <p className="shrink-0 px-4 py-2 text-center text-xs text-gray-500">
            Hover over the image to inspect details.
          </p>
        </section>
      </div>
    </Portal>
  );
}
