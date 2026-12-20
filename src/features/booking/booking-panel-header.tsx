import { Icon } from "@/components/ui/icon";
import { ring } from "@/utils/tokens";

interface BookingPanelHeaderProps {
  title: string;
  step: 1 | 2;
  onClose: () => void;
}

export default function BookingPanelHeader({
  title,
  step,
  onClose,
}: BookingPanelHeaderProps) {
  return (
    <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-4 border-b border-white/10 bg-[#1A1A1A]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl xl:text-2xl font-bold text-white playfair-display-header truncate">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
            Step {step} of 2: {step === 1 ? "Choose your services" : "Your details"}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close booking"
          className={`shrink-0 p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/5 ${ring}`}
        >
          <Icon name="close" className="text-white" />
        </button>
      </div>
      <div className="flex gap-1.5 mt-4" aria-hidden="true">
        <span className="h-1 flex-1 rounded-full bg-[#FF007F]" />
        <span
          className={`h-1 flex-1 rounded-full transition-colors ${
            step === 2 ? "bg-[#FF007F]" : "bg-white/10"
          }`}
        />
      </div>
    </div>
  );
}