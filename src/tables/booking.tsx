import type { ColumnDef, Booking } from "../interfaces/interface";
<<<<<<< HEAD
import { getStatusBadge } from "@/utils/constant";
import { Eraser } from "lucide-react";

=======

const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending": return "pr-2 bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    case "confirmed": return "px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "completed": return "px-3 py-1.5 bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "cancelled": return "px-3 py-1.5 bg-red-500/10 text-red-400 border-red-500/20";
    default: return "bg-gray-500/10 text-gray-400 border-gray-500/20";
  }
};

>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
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
      label: "Instagram Username",
      render: (ig_username) =>
        ig_username ? (
          <a
            href={`https://www.instagram.com/${ig_username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-white hover:text-white/70 underline italic truncate"
          >
            @{ig_username}
          </a>
        ) : (
          <p className="block text-white hover:text-white/70 italic truncate">
            No Instagram Name
          </p>
        ),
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
          {services?.map((item: any, i: number) => (
            <div
              key={i}
              className="flex items-center gap-2 bg-white/5 p-1.5 pr-3 rounded-md border border-white/5"
            >
              {item.design?.image_url ? (
<<<<<<< HEAD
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
                  {item.service?.name === "Bespoke Nails" && (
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
                      className="lucide lucide-sparkles preview-icon text-white/70"
                    >
=======
                <img src={item.design.image_url} alt="Design" className="w-8 h-10 object-cover rounded" />
              ) : item.custom_image_url ? (
                <img src={item.custom_image_url} alt="Custom" className="w-8 h-10 object-cover rounded" />
              ) : (
                <div className="w-8 h-10 rounded bg-black/50 border border-white/10 flex items-center justify-center text-gray-500">
                  {item.service?.name === "Bespoke Nails" && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sparkles preview-icon text-white/70">
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
                      <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
                      <path d="M20 2v4" />
                      <path d="M22 4h-4" />
                      <circle cx="4" cy="20" r="2" />
                    </svg>
                  )}
<<<<<<< HEAD
                  {item.service?.name === "Nails Removal" && (
                   <Eraser className = {`text-white/70`}/>
=======
                  {item.service?.name === "Nail Removal" && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-eraser preview-icon text-white/70">
                      <path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" />
                      <path d="m5.082 11.09 8.828 8.828" />
                    </svg>
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
                  )}
                </div>
              )}
              <div>
<<<<<<< HEAD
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
=======
                <p className="text-xs font-bold text-white">{item.service?.name}</p>
                {item.design && <p className="text-[10px] text-gray-400">{item.design.title}</p>}
                {item.custom_image_url && <p className="text-[10px] text-[#FF007F]">Custom</p>}
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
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
<<<<<<< HEAD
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
=======
        <div className={`inline-block rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(status)}`}>
          {status.toLocaleLowerCase() === "pending" && (
            <span className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" height="30" width="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-dot preview-icon animate-pulse">
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
                <circle cx="12" cy="12" r="1" />
              </svg>{" "}
              {status}
            </span>
          )}
          {status.toLocaleLowerCase() === "confirmed" && (
            <span className="flex items-center">
<<<<<<< HEAD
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
=======
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check preview-icon mr-1">
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {status}
            </span>
          )}
          {status.toLocaleLowerCase() === "completed" && (
            <span className="flex items-center">
<<<<<<< HEAD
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
=======
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check preview-icon mr-1">
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {status}
            </span>
          )}
          {status.toLocaleLowerCase() === "cancelled" && (
            <span className="flex items-center">
<<<<<<< HEAD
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
=======
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x preview-icon mr-1">
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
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
<<<<<<< HEAD
};
=======
};
>>>>>>> 9d62eaa (Adding shadcn ui as frontend components, changing the data table using the shadcn component, installing shadcn components)
