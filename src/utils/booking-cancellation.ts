export const BOOKING_CANCELLATION_REASONS = [
  "Schedule conflict",
  "Change of plans",
  "Illness or emergency",
  "Financial reasons",
  "Other",
] as const;

export type BookingCancellationReason =
  (typeof BOOKING_CANCELLATION_REASONS)[number];
