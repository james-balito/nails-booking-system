import { useMemo, useState } from "react";
import type { NailData } from "@/interfaces/design";

export function useGalleryFilters(images: NailData[]) {
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(12);
  const [showFilters, setShowFilters] = useState(false);

  const allShapes = useMemo(
    () => Array.from(new Set(images.map((i) => i.shape))),
    [images],
  );
  const allColors = useMemo(
    () => Array.from(new Set(images.flatMap((i) => i.colors))),
    [images],
  );
  const allDesigns = useMemo(
    () => Array.from(new Set(images.flatMap((i) => i.designs))),
    [images],
  );

  const filteredImages = useMemo(() => {
    if (selectedFilters.length === 0) return images;
    return images.filter((image) =>
      selectedFilters.every(
        (f) =>
          image.shape === f ||
          image.colors.includes(f) ||
          image.designs.includes(f),
      ),
    );
  }, [selectedFilters, images]);

  const visibleImages = filteredImages.slice(0, visibleCount);

  const toggleFilter = (value: string) => {
    setSelectedFilters((prev) =>
      prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value],
    );
    setVisibleCount(12);
  };

  const clearFilters = () => setSelectedFilters([]);

  const loadMore = (amount = 8) => {
    setVisibleCount((n) => n + amount);
  };

  return {
    selectedFilters,
    toggleFilter,
    clearFilters,
    showFilters,
    setShowFilters,
    allShapes,
    allColors,
    allDesigns,
    filteredImages,
    visibleImages,
    visibleCount,
    loadMore,
  };
}