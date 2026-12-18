import { SearchableDropdown } from "@/components/ui/searchable-dropdown";
import { Sliders, X } from "lucide-react";
import { btnGhost, badgeCls, ring } from "@/utils/tokens";
import type { NailData } from "@/interfaces/design";

interface FilterProps {
  itemImages: NailData[];
  selectedItemFilters: string[];
  showFilter: boolean;
  allShapes: string[];
  allColors: string[];
  allDesigns: string[];
  onClickShowFilters: () => void;
  onClickSelectedFilters: () => void;
  onClickToggleFilter: (filter: string) => void;
}

export default function FilterDesign({
  itemImages,
  selectedItemFilters,
  showFilter,
  allShapes,
  allColors,
  allDesigns,
  onClickShowFilters,
  onClickSelectedFilters,
  onClickToggleFilter,
}: FilterProps) {
  return (
    <section
      aria-label="Filter designs"
      className="w-full bg-white/[0.02] border border-white/10 p-4 sm:p-6 rounded-2xl sm:rounded-3xl mb-8 sm:mb-12"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-white font-bold text-base sm:text-lg">
            Filter designs
          </h2>
          <p
            className="text-xs sm:text-sm text-gray-400 mt-0.5"
            aria-live="polite"
          >
            {selectedItemFilters.length > 0
              ? `${itemImages.length} ${
                  itemImages.length === 1 ? "look matches" : "looks match"
                } your filters`
              : "Narrow down by shape, color, or style"}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedItemFilters.length > 0 && (
            <button
              onClick={onClickSelectedFilters}
              className={`px-3 py-2 text-sm font-semibold rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all ${ring}`}
            >
              Clear all
            </button>
          )}
          <button
            onClick={onClickShowFilters}
            aria-expanded={showFilter}
            className={`sm:hidden inline-flex items-center gap-2 px-3 py-2 text-sm ${btnGhost} rounded-lg`}
          >
            <Sliders size={16} />
            Filters
            {selectedItemFilters.length > 0 && (
              <span className={badgeCls}>{selectedItemFilters.length}</span>
            )}
          </button>
        </div>
      </div>

      {selectedItemFilters.length > 0 && (
        <ul className="flex flex-wrap gap-2 mt-4">
          {selectedItemFilters.map((filter) => (
            <li
              key={filter}
              className="flex items-center gap-1 bg-[#FF007F]/15 border border-[#FF007F]/30 text-[#FF007F] pl-3 pr-1 py-1 rounded-full text-xs sm:text-sm font-semibold"
            >
              {filter}
              <button
                onClick={() => onClickToggleFilter(filter)}
                aria-label={`Remove filter ${filter}`}
                className={`grid h-6 w-6 place-items-center rounded-full hover:bg-[#FF007F] hover:text-white transition-colors ${ring}`}
              >
                <X size={12} strokeWidth={2.5} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div
        className={`${
          showFilter ? "grid" : "hidden"
        } sm:grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 mt-4 sm:mt-6`}
      >
        <SearchableDropdown
          title="Shape"
          options={allShapes}
          selected={selectedItemFilters}
          onToggle={onClickToggleFilter}
        />
        <SearchableDropdown
          title="Color"
          options={allColors}
          selected={selectedItemFilters}
          onToggle={onClickToggleFilter}
        />
        <SearchableDropdown
          title="Design"
          options={allDesigns}
          selected={selectedItemFilters}
          onToggle={onClickToggleFilter}
        />
      </div>
    </section>
  );
}