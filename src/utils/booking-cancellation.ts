export const BOOKING_CANCELLATION_REASONS = [
  "Schedule conflict",
  "Change of plans",
  "Illness or emergency",
  "Financial reasons",
  "Other",
] as const;

export type BookingCancellationReason =
  (typeof BOOKING_CANCELLATION_REASONS)[number];

export function isCancellationReasonValid(
  reason: BookingCancellationReason | "",
  details: string,
): reason is BookingCancellationReason {
  return (
    reason !== "" &&
    (reason !== "Other" ||
      (details.trim().length > 0 && details.trim().length <= 500))
  );
}

export function formatCancellationReason(
  reason?: string | null,
  details?: string | null,
) {
  if (!reason) return "Not provided";
  if (reason === "Other" && details?.trim()) {
    return `Other: ${details.trim()}`;
  }
  return reason;
}

export function cancellationRequestErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null) {
    const code = "code" in error ? error.code : undefined;
    const message =
      "message" in error && typeof error.message === "string"
        ? error.message
        : "";

    if (code === "PGRST202") {
      return "Cancellation setup is incomplete in Supabase. Apply the cancellation migrations in order, then reload the page.";
    }
    if (code === "PGRST204" || code === "42703") {
      return "Supabase is missing cancellation fields. Apply the cancellation migrations before requesting a cancellation.";
    }
    if (code === "22023" && message) return message;
  }

  return "Couldn't send your cancellation request. Please try again.";
}
