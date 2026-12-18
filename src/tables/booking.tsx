import type { Booking } from "../interfaces/booking";
import type { ColumnDef } from "@/interfaces/data-table";
import { getStatusBadge } from "@/utils/tokens";
import { cleanIg } from "@/utils/instagram";
import { Eraser } from "lucide-react";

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
        // Collect: primary IG + each client's IG from booking_services
        const igs = new Set<string>();

        const primary = cleanIg(booking.ig_username);
        if (primary) igs.add(primary);

        booking.booking_services?.forEach((s: any) => {
          const cIg = cleanIg(s.ig_username);
          if (cIg) igs.add(cIg);
        });

        if (igs.size === 0) {
          return (
            <p className="text-white/70 italic truncate">No Instagram Name</p>
          );
        }

        return (
          <div className="flex flex-col gap-0.5">
            {Array.from(igs).map((ig) => (
              <a
                key={ig}
                href={`https://www.instagram.com/${ig}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white hover:text-white/70 underline italic truncate"
              >
                @{ig}
              </a>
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
      render: (services) => (
        <div className="flex flex-wrap gap-2">
          {services
            ?.filter((item: any) => item.service?.name !== "Bespoke Nails")
            .map((item: any, i: number) => (
              <div
                key={i}
                className="flex items-center gap-2 bg-white/5 p-1.5 pr-3 rounded-md border border-white/5"
              >
                {item.design?.image_url ? (
                  <img
                    src={item.design.image_url}
                    alt="Design"
                    className="w-8 h-10 object-cover rounded"
                  />
                ) : item.custom_image_url ? (
                  <img
                    src={item.custom_image_url}
                    alt="Custom"
                    className="w-8 h-10 object-cover rounded"
                  />
                ) : (
                  <div className="w-8 h-10 rounded bg-black/50 border border-white/10 flex items-center justify-center text-gray-500">
                    {item.service?.name === "Nails Removal" && (
                      <Eraser className={`text-white/70`} />
                    )}
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-white">
                    {item.service?.name}
                  </p>
                  {item.design && (
                    <p className="text-[10px] text-gray-400">
                      {item.design.title}
                    </p>
                  )}
                  {item.custom_image_url && (
                    <p className="text-[10px] text-[#FF007F]">Custom</p>
                  )}
                </div>
              </div>
            ))}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (status) => (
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
