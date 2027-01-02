import { ChipGroup } from "../../components/ui/chip-group";
import { Search, X } from "lucide-react";
import { btnPrimary, ring, scrollGuard } from "@/utils";
import type { NailData } from "@/interfaces";
import MagnifyingImage from "@/components/magnifying-image";

interface DesignDetailProps {
  nail: NailData | null;
  isDetailShown: boolean;
  pickingForClientId: boolean;
  onClose: () => void;
  onBook: () => void;
  reveal: (i: number) => { className: string; style: React.CSSProperties };
}

export default function DesignDetails({
  nail,
  isDetailShown,
  pickingForClientId,
  onClose,
  onBook,
  reveal,
}: DesignDetailProps) {
  if (!nail) return null;
  return (
    <div
      {...scrollGuard}
      role="dialog"
      aria-modal="true"
      aria-label={nail.title ?? "Design details"}
      className={`fixed inset-0 z-[9998] flex items-end sm:items-center justify-center sm:p-4 lg:p-6 ${
        isDetailShown ? "" : "pointer-events-none"
      }`}
    >
      <div
        className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity motion-reduce:transition-none ${
          isDetailShown
            ? "opacity-100 duration-300 ease-out"
            : "opacity-0 duration-200 ease-in"
        }`}
        onClick={onClose}
      />

      <div
        className={`relative w-full sm:max-w-xl md:max-w-4xl xl:max-w-5xl max-h-[92dvh] bg-[#0A0A0A] border border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row transform-gpu will-change-transform transition-all motion-reduce:transition-none ${
          isDetailShown
            ? "opacity-100 translate-y-0 duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            : "opacity-0 translate-y-full sm:translate-y-4 sm:scale-95 duration-200 ease-in"
        }`}
      >
        <button
          onClick={onClose}
          aria-label="Close details"
          className={`absolute top-3 right-3 sm:top-4 sm:right-4 z-10 p-2 bg-black/60 text-gray-300 hover:text-white rounded-full backdrop-blur-md ${ring}`}
        >
          <X />
        </button>

        <div className="w-full md:w-1/2 h-56 sm:h-72 md:h-auto shrink-0 bg-[#1A1A1A] overflow-hidden">
          <div
            className="group relative h-full w-full"
          >
            <MagnifyingImage
              src={nail.img}
              alt={nail.title}
              className={`h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                isDetailShown ? "scale-100" : "scale-110"
              }`}
            />
            <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors group-hover:bg-black/90">
              <Search aria-hidden="true" className="h-3.5 w-3.5" />
              Hover to magnify
            </span>
          </div>
        </div>

        <div className="w-full md:w-1/2 flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 lg:p-8 flex flex-col">
          <div {...reveal(0)}>
            <h2 className="cormorant-garamond-header text-2xl sm:text-3xl xl:text-4xl font-bold text-white mb-3">
              {nail.title}
            </h2>
            <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-6 max-w-prose">
              {nail.description}
            </p>
          </div>

          <div
            className={`${reveal(1).className} space-y-5 mb-6`}
            style={reveal(1).style}
          >
            <ChipGroup label="Shape" items={nail ? [nail.shape] : []} />
            <ChipGroup label="Colors" items={nail.colors} />
            <ChipGroup label="Designs" items={nail.designs} />
          </div>

          <div
            className={`${reveal(2).className} mt-auto`}
            style={reveal(2).style}
          >
            <button
              onClick={onBook}
              className={`w-full py-3.5 text-sm shadow-[0_0_20px_rgba(255,0,127,0.3)] ${btnPrimary}`}
            >
              {pickingForClientId ? `Assign this to client` : "Book this look"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
