import { useNavigate } from "react-router-dom";
import supabase from "@/config/supabaseClient";
import { submitBooking } from "@/lib/booking/sublmit-booking";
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

  return async function handleConfirmBooking(booking: any) {
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    if (authError || !session?.user) {
      resetBooking();
      notify({ tone: "error", title: "Login required", message: "Please log in to book an appointment." }, 2500);
      setTimeout(() => navigate("/login"), 2500);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitBooking({
        userId: session.user.id,
        ...booking,
      });
      if (!result.ok) {
        setErrors(result.errors);
        return notify({ tone: "info", title: "Missing information", message: Object.values(result.errors)[0] });
      }
      resetBooking();
      notify({ tone: "success", title: "Booking request sent", message: "We'll review and confirm shortly." }, 5000);
    } catch (error: any) {
      console.error("Booking submit error:", error);
      notify({ tone: "error", title: "Couldn't submit your booking", message: error?.message ?? "Please try again." }, 5000);
    } finally {
      setSubmitting(false);
    }
  };
}