export const TOMORROW_BOOKING_CUTOFF_HOUR = 17;
const BUSINESS_TIME_ZONE = "Asia/Manila";

function businessDateTimeParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

export function businessTodayISO(now = new Date()): string {
  const parts = businessDateTimeParts(now);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function businessNowMinutes(now = new Date()): number {
  const parts = businessDateTimeParts(now);
  return Number(parts.hour) * 60 + Number(parts.minute);
}

export function earliestBookableISO(now = new Date()): string {
  const [year, month, day] = businessTodayISO(now).split("-").map(Number);
  const earliest = new Date(year, month - 1, day);
  earliest.setDate(
    earliest.getDate() +
      (businessNowMinutes(now) >= TOMORROW_BOOKING_CUTOFF_HOUR * 60 ? 2 : 1),
  );
  const nextYear = earliest.getFullYear();
  const nextMonth = String(earliest.getMonth() + 1).padStart(2, "0");
  const nextDay = String(earliest.getDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

export function canBookDate(date: string, now = new Date()): boolean {
  return date >= earliestBookableISO(now);
}
