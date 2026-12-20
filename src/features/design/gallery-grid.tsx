import type { RefObject } from "react";
import NailsCard from "@/components/nails-card";
import { Icon } from "@/components/ui/icon";
import { btnPrimary, btnGhost } from "@/utils/tokens";
import type { NailData } from "@/interfaces/design";

interface GalleryGridProps {
  loading: boolean;
  error: string | null;
  images: NailData[];            // the visible slice (filteredImages.slice(0, visibleCount))
  total: number;                 // filteredImages.length — used by empty-state text
  gridRef: RefObject<HTMLDivElement | null>;
  onRetry: () => void;
  onClearFilters: () => void;
  onCardClick: (image: NailData) => void;
  onBookClick: (image: NailData) => void;
}

export default function GalleryGrid({
  loading,
  error,
  images,
  total,
  gridRef,
  onRetry,
  onClearFilters,
  onCardClick,
  onBookClick,
}: GalleryGridProps) {
  // Loading skeleton
  if (loading) {
    return (
      <div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8"
        aria-busy="true"
        aria-label="Loading designs"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[3/4] rounded-2xl bg-[#1A1A1A] border border-white/5 animate-pulse"
          />
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        role="alert"
        className="max-w-md mx-auto py-12 sm:py-16 text-center px-4"
      >
        <div className="w-14 h-14 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-4">
          <Icon name="alert" size={28} />
        </div>
        <h3 className="text-white text-lg sm:text-xl font-bold mb-1">
          We couldn't load the designs
        </h3>
        <p className="text-gray-400 text-sm mb-5">{error}</p>
        <button
          onClick={onRetry}
          className={`px-6 py-3 text-sm ${btnPrimary}`}
        >
          Try again
        </button>
      </div>
    );
  }

  // Empty state (no designs match the current filters)
  if (images.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-12 sm:py-20 px-4">
        <div className="w-14 h-14 rounded-full bg-[#FF007F]/10 text-[#FF007F] flex items-center justify-center mx-auto mb-4">
          <Icon name="search" size={26} />
        </div>
        <h3 className="text-white text-xl sm:text-2xl font-bold mb-1">
          No designs found
        </h3>
        <p className="text-gray-400 text-sm sm:text-base mb-5">
          Try removing a filter to see more looks.
        </p>
        {total === 0 && (
          <button
            onClick={onClearFilters}
            className={`px-6 py-3 text-sm ${btnGhost}`}
          >
            Clear all filters
          </button>
        )}
      </div>
    );
  }

  // Grid of cards
  return (
    <div
      ref={gridRef}
      className="nails-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8"
    >
      {images.map((image) => (
        <NailsCard
          key={image.id}
          img={image.img}
          title={image.title}
          description={image.description}
          shape={image.shape}
          colors={image.colors}
          designs={image.designs}
          onClick={() => onCardClick(image)}
          onBookClick={() => onBookClick(image)}
        />
      ))}
    </div>
  );
}