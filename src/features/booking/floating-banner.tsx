import type { BookingFlow } from "./hooks/useBookingFlow";
import PillBanner from "../../components/pill-banner";

interface FloatingBannersProps {
  booking: BookingFlow;
}

export default function FloatingBanners({ booking }: FloatingBannersProps) {
  return (
    <>
      {/* Pending: pick a design */}
      {booking.pendingServices.length > 0 && (
        <PillBanner
          position="bottom"
          icon="gallery"
          title="Pick a design for your booking"
          subtitle={`${booking.pendingServices.map((s) => s.name).join(" + ")}. Tap "Book this look" on any design.`}
          onClose={booking.handlePendingCancel}
          ariaLabel="Cancel design selection"
        />
      )}

      {/* In progress: minimized booking */}
      {booking.isPanelMinimized && booking.hasDraft && (
        <PillBanner
          position="top"
          icon="gallery"
          title="Booking in progress"
          subtitle={
            booking.selectedDesign
              ? booking.selectedDesign.title
              : booking.selectedServices.map((s) => s.name).join(" + ") ||
                "Your booking"
          }
          image={booking.selectedDesign?.img}
          onResume={() => booking.setIsPanelMinimized(false)}
          onClose={booking.handleDiscardDraft}
          ariaLabel="Discard booking"
        />
      )}

      {/* Picking for client */}
      {booking.pickingForClientId && (
        <PillBanner
          position="bottom"
          icon="gallery"
          title="Pick a design for the client"
          subtitle='Tap "Book this look" on any design.'
          onClose={() => booking.setPickingForClientId(null)}
          ariaLabel="Cancel design selection"
        />
      )}
    </>
  );
}