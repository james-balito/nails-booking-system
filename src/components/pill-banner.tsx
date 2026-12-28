import type { IconName } from "@/types";
import { btnPrimary, ring } from "@/utils";
import { Icon } from "@/components/ui/icon";

interface PillBannerProps {
  position: "top" | "bottom";
  icon: IconName;
  title: string;
  subtitle: string;
  image?: string;
  onClose: () => void;
  ariaLabel: string;
  onResume?: () => void;
}
export default function PillBanner({
  position,
  icon,
  title,
  subtitle,
  image,
  onClose,
  ariaLabel,
  onResume,
}: PillBannerProps) {
  const posClass =
    position === "bottom"
      ? "bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6"
      : "top-20";
  const anim = position === "bottom" ? "slide-in-from-bottom-5" : "slide-in-from-top-4";

  return (
    <div
      className={`fixed ${posClass} left-1/2 -translate-x-1/2 z-[9990] w-[calc(100vw-2rem)] sm:w-auto sm:max-w-[90vw] animate-in ${anim} fade-in duration-300`}
    >
      <div className="bg-[#1A1A1A] border border-[#FF007F]/50 text-white p-2.5 sm:pl-3 sm:pr-3 sm:px-5 sm:py-3.5 rounded-2xl sm:rounded-full shadow-[0_0_40px_rgba(255,0,127,0.3)] flex items-center gap-2 sm:gap-3 sm:gap-4">
        {image && (
          <img
            src={image}
            alt=""
            className="w-9 h-11 sm:w-10 sm:h-12 object-cover rounded-md shrink-0"
          />
        )}
        {!image && (
          <div className="w-9 h-9 rounded-full bg-[#FF007F]/20 text-[#FF007F] flex items-center justify-center shrink-0">
            <Icon name={icon} size={18} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-snug">{title}</p>
          <p className="text-xs text-gray-400 leading-snug truncate sm:max-w-[220px] xl:max-w-xs">
            {subtitle}
          </p>
        </div>
        {onResume && (
          <button
            onClick={onResume}
            className={`shrink-0 px-4 py-2 text-xs ${btnPrimary} rounded-full`}
          >
            Resume
          </button>
        )}
        <button
          onClick={onClose}
          aria-label={ariaLabel}
          className={`shrink-0 p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors ${ring}`}
        >
          <Icon name="close" size={16} />
        </button>
      </div>
    </div>
  );
}