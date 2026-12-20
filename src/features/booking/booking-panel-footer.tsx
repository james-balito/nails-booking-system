import { btnPrimary } from "@/utils/tokens";
import type { BookingFlow } from "./hooks/useBookingFlow";

interface BookingPanelFooterProps {
  booking: BookingFlow;
  loadingServices: boolean;
  slotText: string;
  onSubmit: () => void;
}

const EXCLUDED_SLUGS = ["gallery-selection", "custom"];

function countSelected(booking: BookingFlow) {
  return booking.selectedServices.filter(
    (s) => !EXCLUDED_SLUGS.includes(s.slug),
  ).length;
}

export default function BookingPanelFooter({
  booking,
  loadingServices,
  slotText,
  onSubmit,
}: BookingPanelFooterProps) {
  const { selectedServices, hasCustomSelected } = booking;

  const hasBespoke = selectedServices.some((s) => s.slug === "bespoke");
  const bespokeNeedsChoice =
    hasBespoke && !booking.selectedDesign && !hasCustomSelected;

  const continueLabel = () => {
    const n = countSelected(booking);
    return n > 0 ? `Continue with ${n} selected` : "Continue";
  };

  const canShowSelectionFooter =
    booking.showSelectionScreen && !loadingServices && booking.servicesCount > 0;

  const canShowBespokeFooter =
    booking.showBespokeSelection && !loadingServices && booking.servicesCount > 0;

  return (
    <>
      {canShowSelectionFooter && (
        <div className="p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-[#1A1A1A]">
          <button
            onClick={() => {
              if (selectedServices.length === 0)
                return booking.showValidationError(
                  "Please select at least one service.",
                );
              booking.setScreen(bespokeNeedsChoice ? "BespokeSelection" : "Form");
            }}
            className={`w-full py-3.5 text-sm ${btnPrimary}`}
          >
            {continueLabel()}
          </button>
        </div>
      )}

      {canShowBespokeFooter && (
        <div className="p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-[#1A1A1A]">
          <button
            onClick={() => {
              if (selectedServices.length === 0)
                return booking.showValidationError(
                  "Please select at least one service.",
                );
              if (bespokeNeedsChoice)
                return booking.showValidationError(
                  "Please choose a gallery set or upload a custom inspiration photo.",
                );
              booking.setScreen("Form");
            }}
            className={`w-full py-3.5 text-sm ${btnPrimary}`}
          >
            {continueLabel()}
          </button>
        </div>
      )}

      {booking.showFormScreen && (
        <div className="p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-[#1A1A1A]">
          {slotText && (
            <p className="text-sm text-white font-semibold text-center mb-3">
              {slotText}
            </p>
          )}
          <button
            onClick={onSubmit}
            disabled={booking.isSubmitting}
            className={`w-full py-3.5 text-sm ${btnPrimary}`}
          >
            {booking.isSubmitting ? "Submitting…" : "Submit booking"}
          </button>
          <p className="text-center text-xs text-gray-500 mt-3">
            We'll confirm your appointment and final pricing by DM or email.
          </p>
        </div>
      )}
    </>
  );
}