import { ConfirmDialog } from "@/components/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { ring } from "@/utils/tokens";
import type { BookingFlow } from "./hooks/useBookingFlow";

interface ConfirmDialogsProps {
  booking: BookingFlow;
  onScrollToGallery?: () => void;
}

export default function ConfirmDialogs({
  booking,
  onScrollToGallery,
}: ConfirmDialogsProps) {
  const { selectedDesign } = booking;

  return (
    <>
      {/* Pending design change — user clicked a new design while one was chosen */}
      {booking.pendingDesignChange && (
        <ConfirmDialog
          icon="alert"
          title="Change your chosen set?"
          preview={
            selectedDesign
              ? {
                  img: selectedDesign.img,
                  label: "Currently chosen",
                  name: selectedDesign.title,
                  faded: true,
                }
              : undefined
          }
          confirmLabel="Yes, replace"
          cancelLabel="Keep current"
          onCancel={() => booking.setPendingDesignChange(null)}
          onConfirm={() => {
            const next = booking.pendingDesignChange;
            booking.setPendingDesignChange(null);
            if (next) booking.applyDesign(next);
          }}
        >
          {selectedDesign ? (
            <>
              Choosing this set will replace your current selection{" "}
              <strong className="text-white">"{selectedDesign.title}"</strong>.
            </>
          ) : (
            "Add this design to your booking."
          )}
        </ConfirmDialog>
      )}

      {/* Request change design — user clicked "Change design" in the form */}
      {booking.confirmChangeDesign && (
        <ConfirmDialog
          icon="alert"
          title="Change your chosen set?"
          preview={
            selectedDesign
              ? {
                  img: selectedDesign.img,
                  label: "Currently chosen",
                  name: selectedDesign.title,
                  faded: true,
                }
              : undefined
          }
          confirmLabel="Yes, browse designs"
          cancelLabel="Keep current"
          onCancel={() => booking.setConfirmChangeDesign(false)}
          onConfirm={() => {
            booking.setConfirmChangeDesign(false);
            booking.setIsPanelMinimized(true);
            setTimeout(() => onScrollToGallery?.(), 150);
          }}
        >
          {selectedDesign
            ? `You've already chosen "${selectedDesign.title}". Opening the gallery lets you pick a different set, which will replace it.`
            : "Browse the gallery to choose a set."}
        </ConfirmDialog>
      )}

      {/* Book custom */}
      {booking.pendingCustomService && (
        <ConfirmDialog
          icon="palette"
          title="Book a custom nail set?"
          preview={
            selectedDesign
              ? {
                  img: selectedDesign.img,
                  label: "Will be removed",
                  name: selectedDesign.title,
                  faded: true,
                }
              : undefined
          }
          confirmLabel="Yes, go custom"
          cancelLabel="Cancel"
          onCancel={() => booking.setPendingCustomService(null)}
          onConfirm={() => {
            const next = booking.pendingCustomService;
            booking.setPendingCustomService(null);
            if (next) booking.applyCustom(next.service, { stay: next.stay });
          }}
        >
          {selectedDesign ? (
            <>
              Choosing a custom set will remove your selected design{" "}
              <strong className="text-white">"{selectedDesign.title}"</strong>.
              You'll upload your inspiration photo on the next step.
            </>
          ) : (
            <>
              You'll upload your inspiration photo or Pinterest reference on
              the next step so we can recreate it for you.
            </>
          )}
        </ConfirmDialog>
      )}

      {/* Cancel pending booking */}
      {booking.showPendingConfirm && (
        <ConfirmDialog
          tone="danger"
          icon="alert"
          title="Cancel pending booking?"
          confirmLabel="Yes, cancel"
          cancelLabel="Keep booking"
          onCancel={() => booking.setShowPendingConfirm(false)}
          onConfirm={() => {
            booking.resetBooking();
          }}
        >
          No selections have been made yet.
        </ConfirmDialog>
      )}

      {/* Discard booking */}
      {booking.showCancelConfirm && (
        <ConfirmDialog
          tone="danger"
          icon="alert"
          title="Discard this booking?"
          confirmLabel="Yes, discard"
          cancelLabel="Keep booking"
          onCancel={() => booking.setShowCancelConfirm(false)}
          onConfirm={() => {
            booking.resetBooking();
          }}
          footerAction={
            !booking.isPanelMinimized ? (
              <button
                onClick={() => {
                  booking.setShowCancelConfirm(false);
                  booking.setIsPanelMinimized(true);
                }}
                className={`mt-4 inline-flex items-center gap-1.5 text-sm text-[#FF007F] hover:text-white transition-colors rounded-md ${ring}`}
              >
                <Icon name="minimize" size={14} />
                Minimize and keep browsing designs
              </button>
            ) : undefined
          }
        >
          Your selected services, design, date, time, and notes will be lost.
        </ConfirmDialog>
      )}
    </>
  );
}