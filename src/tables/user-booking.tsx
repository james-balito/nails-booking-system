import { Hourglass } from "lucide-react";
import type { UserBooking } from "@/interfaces/booking";
import type { ColumnDef } from "@/interfaces/data-table";
import { STATUSWOUTLABEL, serviceNames } from "@/utils/booking";
import { formatDate, shortDate } from "@/utils/date";
import { CalendarX } from "lucide-react";
import { businessTodayISO } from "@/utils/booking-date";

export function userBookingColumns({
  onRequestCancellation,
  onImageClick,
  requestingId,
}: {
  onRequestCancellation: (booking: UserBooking) => void;
  onImageClick: (src: string, title: string) => void;
  requestingId: string | null;
}): ColumnDef<UserBooking>[] {
  return [
    {
      key: "date",
      label: "Appointment",
      render: (date, booking) => (
        <div>
          <p className="font-semibold text-white">
            {shortDate(date as string)},{" "}
            {formatDate(date as string, { year: "numeric" })}
          </p>
          <p className="mt-0.5 text-xs text-gray-400">{booking.time}</p>
        </div>
      ),
    },
    {
      key: "booking_services",
      label: "Services",
      render: (_, booking) => (
        <p className="min-w-32 text-gray-300">{serviceNames(booking)}</p>
      ),
    },
    {
      key: "booking_services",
      label: "Design / inspiration",
      render: (_, booking) => {
        const images = booking.booking_services
          .map((item) => ({
            id: item.id,
            src: item.design?.image_url ?? item.custom_image_url,
            title: item.design?.title ?? "Custom inspiration",
          }))
          .filter((item) => item.src);

        if (images.length === 0) {
          return <span className="text-gray-500">No image</span>;
        }

        return (
          <div className="flex gap-2">
            {images.map((image) => (
              <button
                key={image.id}
                type="button"
                onClick={() => onImageClick(image.src!, image.title)}
                aria-label={`Open ${image.title}`}
                className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]"
              >
                <img
                  src={image.src ?? ""}
                  alt={image.title}
                  className="h-10 w-10 rounded-lg object-cover"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (status, booking) => {
        const meta =
          STATUSWOUTLABEL[status as string] ?? {
            badge: "border-white/10 bg-white/5 text-gray-300",
            Icon: Hourglass,
          };
        const Icon = meta.Icon;

        return (
          <div className="flex flex-row items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${meta.badge}`}
            >
              <Icon aria-hidden="true" className="h-3.5 w-3.5" />
              {status as string}
            </span>
            {booking.cancellation_requested_at && (
              <span className="text-xs font-medium text-amber-300">
                Cancellation requested
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "created_at",
      label: "Booked on",
      render: (createdAt) => (
        <span className="whitespace-nowrap text-gray-400">
          {new Date(createdAt as string).toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "id",
      label: "Cancellation",
      render: (_, booking) => {
        if (
          booking.cancellation_requested_at &&
          booking.status !== "pending"
        ) {
          return <span className="text-xs text-amber-300">Request sent</span>;
        }
        if (
          booking.date < businessTodayISO() ||
          !["pending", "confirmed"].includes(booking.status)
        ) {
          return <span className="text-xs text-gray-500">Unavailable</span>;
        }
        return (
          <button
            type="button"
            disabled={requestingId === booking.id}
            onClick={() => onRequestCancellation(booking)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 disabled:opacity-50"
          >
            <CalendarX aria-hidden="true" className="h-3.5 w-3.5" />
            {requestingId === booking.id
              ? booking.status === "pending"
                ? "Cancelling…"
                : "Sending…"
              : booking.status === "pending"
                ? "Cancel booking"
                : "Request cancellation"}
          </button>
        );
      },
    },
  ];
}
