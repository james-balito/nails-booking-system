import type { Booking } from "@/interfaces/booking";
import { toMinutes } from "@/utils/time";
import { dayDiff } from "@/utils/date";

/** Pending requests, oldest first (FIFO approval queue). */
export function pendingRequests(bookings: Booking[]): Booking[] {
  return bookings
    .filter((b) => b.status === "pending")
    .sort((a, b) => (a.created_at || "").localeCompare(b.created_at || ""));
}

/** Non-cancelled appointments for a given day, sorted by time. */
export function todaysSchedule(bookings: Booking[], today: string): Booking[] {
  return bookings
    .filter((b) => b.date === today && b.status !== "cancelled")
    .sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
}

/** Count of non-cancelled appointments from today through +7 days. */
export function upcomingWeekCount(bookings: Booking[], today: string): number {
  return bookings.filter((b) => {
    const d = dayDiff(b.date, today);
    return d >= 0 && d <= 7 && b.status !== "cancelled";
  }).length;
}