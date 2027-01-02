import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Portal } from "@/components/ui/portal";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { ring } from "@/utils/tokens";

const MAGNIFICATION = 2.5;
const LENS_SIZE = 180;

export default function ImageZoomModal({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  const [lens, setLens] = useState<{
    x: number;
    y: number;
    relativeX: number;
    relativeY: number;
    width: number;
    height: number;
  } | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useLockBodyScroll(true);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  const updateLens = (event: React.PointerEvent<HTMLImageElement>) => {
    if (event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const relativeX = Math.min(
      1,
      Math.max(0, (event.clientX - bounds.left) / bounds.width),
    );
    const relativeY = Math.min(
      1,
      Math.max(0, (event.clientY - bounds.top) / bounds.height),
    );

    setLens({
      x: event.clientX,
      y: event.clientY,
      relativeX,
      relativeY,
      width: bounds.width,
      height: bounds.height,
    });
  };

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
            <img
              src={src}
              alt={alt}
              draggable={false}
              onPointerEnter={updateLens}
              onPointerMove={updateLens}
              onPointerLeave={() => setLens(null)}
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <p className="shrink-0 px-4 py-2 text-center text-xs text-gray-500">
            Hover over the image to inspect details.
          </p>
        </section>
        {lens && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-[10021] rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.8),0_8px_32px_rgba(0,0,0,0.65)]"
            style={{
              left: lens.x,
              top: lens.y,
              width: LENS_SIZE,
              height: LENS_SIZE,
              transform: "translate(-50%, -50%)",
              backgroundImage: `url("${src}")`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${lens.width * MAGNIFICATION}px ${lens.height * MAGNIFICATION}px`,
              backgroundPosition: `${LENS_SIZE / 2 - lens.relativeX * lens.width * MAGNIFICATION}px ${LENS_SIZE / 2 - lens.relativeY * lens.height * MAGNIFICATION}px`,
            }}
          />
        )}
      </div>
    </Portal>
  );
}
