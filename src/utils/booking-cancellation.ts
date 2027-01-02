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
