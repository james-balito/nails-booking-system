import type { Booking } from "../interfaces/booking";
import type { ColumnDef } from "@/interfaces/data-table";
import { getStatusBadge } from "@/utils/tokens";
import { cleanIg } from "@/utils/instagram";
import { Eraser } from "lucide-react";
import { formatCancellationReason } from "@/utils/booking-cancellation";

export const BookingTable: {
  columns: ColumnDef<Booking>[];
  actions: ("view" | "edit" | "delete")[];
} = {
  columns: [
    {
      key: "user",
      label: "Booked Client",
      render: (_, booking) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#FF007F]/20 flex items-center justify-center text-[#FF007F] font-bold text-lg shrink-0">
            {booking.user?.full_name?.charAt(0) || "U"}
          </div>
          <p className="text-white font-bold truncate">
            {booking.user?.full_name || "Unknown User"}
          </p>
        </div>
      ),
    },
    {
      key: "ig_username",
      label: "Instagram Username/s",
      render: (_value, booking) => {
        const groups = new Map<string, string>();

        const primary = cleanIg(booking.ig_username);
        if (primary) groups.set("Client 1", primary);

        booking.booking_services?.forEach((s: any) => {
          const cIg = cleanIg(s.ig_username);
          if (cIg) {
            const label = s.client_label ?? "Client 1";
            if (!groups.has(label)) groups.set(label, cIg);
          }
        });

        if (groups.size === 0) {
          return (
            <p className="text-white/70 italic truncate">No Instagram Name</p>
          );
        }

        const sortedLabels = Array.from(groups.keys()).sort();

        return (
          <div className="flex flex-col gap-1.5">
            {sortedLabels.map((label) => (
              <div key={label}>
                <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                  {label}
                </p>
                <a
                  href={`https://www.instagram.com/${groups.get(label)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-white hover:text-white/70 underline italic truncate text-sm"
                >
                  @{groups.get(label)}
                </a>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      key: "date",
      label: "Appointment Date & Time",
      render: (date, booking) => (
        <p className="text-sm text-gray-300 font-medium">
          {new Date(date).toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}{" "}
          {booking.time}
        </p>
      ),
    },
    {
      key: "booking_services",
      label: "Chosen Service/s",
      render: (services) => {
        if (!services || services.length === 0) {
          return <p className="text-xs text-gray-500 italic">No services</p>;
        }

        const groups = new Map<string, any[]>();
        services.forEach((item: any) => {
          const label = item.client_label ?? "Client 1";
          if (!groups.has(label)) groups.set(label, []);
          groups.get(label)!.push(item);
        });

        const sortedLabels = Array.from(groups.keys()).sort();

        return (
          <div className="flex flex-col gap-3">
            {sortedLabels.map((label) => {
              const rows = groups.get(label)!;

              // Design rows — dedupe by design_id
              const designRows = rows
                .filter((r: any) => r.design)
                .filter(
                  (r: any, i: number, arr: any[]) =>
                    arr.findIndex((x) => x.design_id === r.design_id) === i,
                );

              const customRows = rows.filter(
                (r: any) => !r.design && r.custom_image_url,
              );
              const removalRows = rows.filter(
                (r: any) =>
                  r.service?.name === "Nails Removal" &&
                  !r.design &&
                  !r.custom_image_url,
              );

              const hasAny =
                designRows.length + customRows.length + removalRows.length > 0;

              if (!hasAny) {
                return (
                  <div key={label}>
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1.5">
                      {label}
                    </p>
                    <p className="text-xs text-gray-500 italic">No service</p>
                  </div>
                );
              }

              return (
                <div key={label}>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1.5">
                    {label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {designRows.map((item: any, i: number) => (
                      <div
                        key={`design-${i}`}
                        className="flex items-center gap-2 bg-white/5 p-1.5 pr-3 rounded-md border border-white/5"
                      >
                        <img
                          src={item.design.image_url}
                          alt={item.design.title}
                          className="w-8 h-10 object-cover rounded"
                        />
                        <div>
                          <p className="text-xs font-bold text-white">
                            {item.design.title}
                          </p>
                          <p className="text-[10px] text-gray-400">
                            Collection set
                          </p>
                        </div>
                      </div>
                    ))}

                    {customRows.map((item: any, i: number) => (
                      <div
                        key={`custom-${i}`}
                        className="flex items-center gap-2 bg-white/5 p-1.5 pr-3 rounded-md border border-white/5"
                      >
                        <img
                          src={item.custom_image_url}
                          alt="Custom"
                          className="w-8 h-10 object-cover rounded"
                        />
                        <div>
                          <p className="text-xs font-bold text-white">
                            Custom Nails
                          </p>
                          <p className="text-[10px] text-[#FF007F]">Custom</p>
                        </div>
                      </div>
                    ))}

                    {removalRows.map((item: any, i: number) => (
                      <div
                        key={`removal-${i}`}
                        className="flex items-center gap-2 bg-white/5 p-1.5 pr-3 rounded-md border border-white/5"
                      >
                        <div className="w-8 h-10 rounded bg-black/50 border border-white/10 flex items-center justify-center">
                          <Eraser className="text-white/70" size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">
                            {item.service?.name ?? "Nails Removal"}
                          </p>
                          <p className="text-[10px] text-gray-400">Removal</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (status, booking) => (
        <div className="flex flex-col items-start gap-1.5">
          <div
            className={`inline-block rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(status)}`}
          >
            {status.toLocaleLowerCase() === "pending" && (
              <span className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="30"
                  width="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-dot preview-icon animate-pulse"
                >
                  <circle cx="12" cy="12" r="1" />
                </svg>{" "}
                {status}
              </span>
            )}
            {status.toLocaleLowerCase() === "confirmed" && (
              <span className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-check preview-icon mr-1"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                {status}
              </span>
            )}
            {status.toLocaleLowerCase() === "completed" && (
              <span className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-check preview-icon mr-1"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                {status}
              </span>
            )}
            {status.toLocaleLowerCase() === "cancelled" && (
              <span className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-x preview-icon mr-1"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
                {status}
              </span>
            )}
          </div>
          {booking.cancellation_requested_at && (
            <>
              <span className="text-[10px] font-semibold text-amber-300">
                Cancellation requested
              </span>
              <span className="max-w-48 text-[10px] text-gray-400">
                Reason:{" "}
                {formatCancellationReason(
                  booking.cancellation_reason,
                  booking.cancellation_reason_details,
                )}
              </span>
            </>
          )}
        </div>
      ),
    },
    {
      key: "created_at",
      label: "Booked On",
      render: (created_at) => (
        <div className="min-w-0 xl:text-sm">
          {new Date(created_at).toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}{" "}
          {new Date(created_at).toLocaleTimeString("en-PH", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </div>
      ),
    },
  ],
  actions: ["view", "edit", "delete"],
};