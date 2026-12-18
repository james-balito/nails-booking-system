// src/components/booking/ServiceList.tsx
import { Check } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { ring } from "@/utils/tokens";
import { serviceIcon } from "@/components/ui/icon";
import type { Service } from "@/interfaces/service";

interface ServiceListProps {
  services: Service[];
  selectedServices: Service[];
  matchBy: "id" | "slug";
  loading: boolean;
  hasCustomSelected: boolean;
  onToggle: (service: Service) => void;
  onPickGallery: (child: Service) => void;
  onPickCustom: (child: Service, stay?: boolean) => void;
  onRemoveCustom: () => void;
}

export default function ServiceList({
  services,
  selectedServices,
  matchBy,
  loading,
  hasCustomSelected,
  onToggle,
  onPickGallery,
  onPickCustom,
  onRemoveCustom,
}: ServiceListProps) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-[#1A1A1A] border border-white/5 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="text-center text-red-400 py-10 text-sm">
        No services are available right now.
      </div>
    );
  }

  const topLevel = services.filter(
    (s) => !s.parent_id && ["bespoke", "removal"].includes(s.slug),
  );

  const isSelected = (service: Service) =>
    matchBy === "slug"
      ? selectedServices.some((s) => s.slug === service.slug)
      : selectedServices.some((s) => s.id === service.id);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <p className="text-gray-400 text-sm">
        Select everything you'd like to book together.
      </p>

      {topLevel.map((service) => {
        const selected = isSelected(service);
        const children = services.filter((c) => c.parent_id === service.id);
        const hasChildren = children.length > 0;
        const iconName = serviceIcon(service.slug);

        return (
          <div
            key={service.id}
            className={`rounded-2xl border transition-all ${
              selected
                ? "border-[#FF007F] bg-[#FF007F]/5 shadow-[0_0_30px_rgba(255,0,127,0.12)]"
                : "border-white/10 bg-[#1A1A1A] hover:border-white/20"
            }`}
          >
            <button
              type="button"
              onClick={() => onToggle(service)}
              aria-pressed={selected}
              className={`w-full flex items-center gap-4 p-4 sm:p-5 text-left rounded-2xl ${ring}`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border transition-colors ${
                  selected
                    ? "bg-[#FF007F] border-[#FF007F] text-white"
                    : "border-gray-500"
                }`}
              >
                {selected && <Check size={14} strokeWidth={3} />}
              </span>
              {iconName && (
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    selected
                      ? "bg-[#FF007F]/20 text-[#FF007F]"
                      : "bg-white/5 text-gray-300"
                  }`}
                >
                  <Icon name={iconName} size={20} />
                </span>
              )}
              <span className="min-w-0">
                <span className="block text-white font-bold text-base sm:text-lg">
                  {service.name}
                </span>
                {service.description && (
                  <span className="block text-xs sm:text-sm text-gray-400 mt-0.5">
                    {service.description}
                  </span>
                )}
              </span>
            </button>

            {selected && hasChildren && !hasCustomSelected && (
              <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-4 border-t border-white/10">
                <p className="text-sm font-semibold text-white mb-3">
                  How would you like to choose your set?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (child.slug === "gallery-selection") {
                          onPickGallery(child);
                        } else {
                          onPickCustom(child, true);
                        }
                      }}
                      className={`group flex items-center gap-3 py-3 px-3.5 rounded-xl border border-white/10 bg-black text-white text-sm font-semibold hover:border-[#FF007F]/60 hover:text-[#FF007F] transition-all text-left ${ring}`}
                    >
                      {child.slug === "custom" && <Icon name="palette" />}
                      {child.slug === "gallery-selection" && (
                        <Icon name="gallery" />
                      )}
                      {child.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selected && hasChildren && hasCustomSelected && (
              <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm text-white">
                  <Check
                    size={16}
                    strokeWidth={3}
                    className="text-[#FF007F]"
                  />
                  Custom nail set selected
                </p>
                <button
                  onClick={onRemoveCustom}
                  className={`text-sm text-red-400 hover:text-red-300 rounded-md ${ring}`}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}