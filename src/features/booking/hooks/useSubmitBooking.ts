import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "@/config/supabaseClient";
import { submitBooking } from "@/lib/booking/submit-booking";
import type { Notice } from "@/types/booking";

export function useSubmitBooking({
  notify,
  resetBooking,
  setErrors,
  setSubmitting,
}: {
  notify: (n: Notice, ms?: number) => void;
  resetBooking: () => void;
  setErrors: (e: Record<string, string>) => void;
  setSubmitting: (v: boolean) => void;
}) {
  const navigate = useNavigate();

  // Synchronous guard — a ref, not state. A second click reads
  // submittingRef.current = true immediately (same frame), even before
  // React re-renders. This closes the double-submit race.
  const submittingRef = useRef(false);

  return async function handleConfirmBooking(booking: any) {
    // Guard — if a submit is already in flight, ignore this click.
    if (submittingRef.current) return;
    submittingRef.current = true;

    // Set React state for the disabled button + "Submitting…" label.
    // This is async — takes effect after the next render.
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

      resetBooking();
      notify(
        {
          tone: "success",
          title: "Booking request sent",
          message: "We'll review and confirm shortly.",
        },
        5000,
      );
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