import { useEffect, useState, useRef } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { badgeCls } from "@/utils/tokens";

export function SearchableDropdown({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const panelId = `dropdown-${title.toLowerCase().replace(/\s+/g, "-")}`;

  const close = () => {
    setIsOpen(false);
    setSearchTerm("");
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ no `export` — local derived value
  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const selectedInThisDropdown = selected.filter((item) =>
    options.includes(item),
  );

  return (
    <div
      className="relative"
      ref={dropdownRef}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <label
        htmlFor={`${panelId}-trigger`}
        className="block text-sm font-semibold text-gray-300 mb-2"
      >
        {title}
      </label>
      <button
        id={`${panelId}-trigger`}
        type="button"
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className={`w-full flex items-center justify-between gap-2 bg-black/50 border text-white text-sm rounded-xl px-4 py-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]/40 ${
          isOpen || selectedInThisDropdown.length > 0
            ? "border-[#FF007F]/60"
            : "border-white/10 hover:border-white/20"
        }`}
      >
        <span
          className={`truncate text-left ${
            selectedInThisDropdown.length === 0 ? "text-gray-500" : ""
          }`}
        >
          {selectedInThisDropdown.length > 0
            ? selectedInThisDropdown.join(", ")
            : `Any ${title.toLowerCase()}`}
        </span>
        <span className="flex items-center gap-2 shrink-0">
          {selectedInThisDropdown.length > 0 && (
            <span className={badgeCls}>{selectedInThisDropdown.length}</span>
          )}
          <ChevronLeft
            size={16}
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="absolute z-50 w-full mt-2 bg-[#1A1A1A] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="p-2 border-b border-white/10">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="text"
                autoFocus
                placeholder={`Search ${title.toLowerCase()}`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-[#FF007F]"
              />
            </div>
          </div>
          <div className="max-h-56 sm:max-h-60 overflow-y-auto p-2 flex flex-col gap-0.5">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const checked = selected.includes(option);
                return (
                  <label
                    key={option}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                      checked ? "bg-[#FF007F]/10" : "hover:bg-white/5"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(option)}
                      className="accent-[#FF007F] w-4 h-4 shrink-0"
                    />
                    <span
                      className={`text-sm ${
                        checked ? "text-white font-semibold" : "text-gray-300"
                      }`}
                    >
                      {option}
                    </span>
                  </label>
                );
              })
            ) : (
              <div className="text-center text-gray-500 text-sm py-6">
                No matches
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}