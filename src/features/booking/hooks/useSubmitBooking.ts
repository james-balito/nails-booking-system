import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "@/config/supabaseClient";
import { submitBooking } from "@/lib/booking/submit-booking";
import type { Notice } from "@/types/booking";
import type { Service } from "@/interfaces/service";

export interface BookingSuccessDetails {
  date: string;
  time: string;
  services: Service[];
  clientCount: number;
  igUsername: string;
}

export function useSubmitBooking({
  notify,
  resetBooking,
  setErrors,
  setSubmitting,
  onSuccess,
}: {
  notify: (n: Notice, ms?: number) => void;
  resetBooking: () => void;
  setErrors: (e: Record<string, string>) => void;
  setSubmitting: (v: boolean) => void;
  onSuccess?: (details: BookingSuccessDetails) => void;
}) {
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  return async function handleConfirmBooking(booking: any) {
    // Guard — block double-click
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const { data: { session }, error: authError } =
        await supabase.auth.getSession();

      if (authError || !session?.user) {
        resetBooking();
        notify(
          {
            tone: "error",
            title: "Login required",
            message: "Please log in to book an appointment.",
          },
          2500,
        );
        setTimeout(() => navigate("/login"), 2500);
        return;
      }

      const result = await submitBooking({
        userId: session.user.id,
        ...booking,
      });

      if (!result.ok) {
        setErrors(result.errors);
        return notify({
          tone: "info",
          title: "Missing information",
          message: Object.values(result.errors)[0],
        });
      }

      // ── Build success details BEFORE resetBooking clears state ──
      const details: BookingSuccessDetails = {
        date: booking.selectedDate,
        time: booking.selectedTime,
        services: booking.selectedServices ?? [],
        clientCount: 1 + (booking.clients?.length ?? 0),
        igUsername: booking.igUsername,
      };

      // Capture state, then reset
      resetBooking();
      onSuccess?.(details);
    } catch (error: any) {
      console.error("Booking submit error:", error);
      notify(
        {
          tone: "error",
          title: "Couldn't submit your booking",
          message: error?.message ?? "Please try again.",
        },
        5000,
      );
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };
}