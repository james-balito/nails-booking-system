import type { BookingStatus } from "@/types/booking";
import { serviceNames } from "@/utils/booking";
import { dayDiff, parseDate, relLabel } from "@/utils/date";
import { timeAgo } from "@/utils/time";
import type { Booking } from "@/interfaces/booking";
import { ring } from "@/utils/tokens";

export function RequestRow({
  booking,
  today,
  updating,
  confirming,
  onStatus,
  onAskDecline,
}: {
  booking: Booking;
  today: string;
  updating: boolean;
  confirming: boolean;
  onStatus: (id: string, status: BookingStatus) => void;
  onAskDecline: (id: string | null) => void;
}) {
  const name = booking.user?.full_name || "Unknown client";
  const handle = booking.ig_username?.trim().replace(/^@+/, "");
  const diff = dayDiff(booking.date, today);
  const d = parseDate(booking.date);
  const passed = diff < 0;

  return (
    <li className="rounded-xl border border-white/5 bg-white/[0.02] p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex min-w-0 grow basis-56 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FF007F]/20 text-lg font-bold text-[#FF007F]">
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-bold text-white">{name}</p>
            <p className="truncate text-xs text-gray-400">
              {handle ? `@${handle} · ` : ""}
              requested {timeAgo(booking.created_at)}
            </p>
          </div>
        </div>

        <div className="min-w-0 grow basis-44">
          <p className="text-sm font-semibold text-white">
            {d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at {booking.time}
          </p>
          <p className="truncate text-xs text-gray-400">
            <span className={passed ? "text-red-300" : ""}>{passed ? "Date passed" : relLabel(diff)}</span> ·{" "}
            {serviceNames(booking)}
          </p>
        </div>

        {confirming ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto">
            <span className="text-sm text-gray-300">Decline this request?</span>
            <div className="flex gap-2">
              <button
                onClick={() => onAskDecline(null)}
                className={`rounded-lg bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 ${ring}`}
              >
                Keep
              </button>
              <button
                onClick={() => onStatus(booking.id, "cancelled")}
                disabled={updating}
                className={`rounded-lg bg-red-500 px-3 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50 ${ring}`}
              >
                {updating ? "Working…" : "Yes, decline"}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex w-full gap-2 sm:w-auto">
            <button
              onClick={() => onAskDecline(booking.id)}
              className={`grow rounded-lg bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20 sm:grow-0 ${ring}`}
            >
              Decline
            </button>
            <button
              onClick={() => onStatus(booking.id, "confirmed")}
              disabled={updating}
              className={`grow rounded-lg bg-[#FF007F] px-5 py-2 text-sm font-bold text-white hover:bg-[#ff1a8c] active:scale-[0.98] disabled:opacity-50 sm:grow-0 ${ring}`}
            >
              {updating ? "Confirming…" : "Confirm"}
            </button>
          </div>
        )}
      </div>
    </li>
  );
}