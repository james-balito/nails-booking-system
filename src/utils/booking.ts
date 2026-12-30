import { Star, Hourglass, CircleCheck, Sparkles, CircleX } from "lucide-react";
import type { BookingStatus } from "@/types/booking";

export const STATUSWOUTLABEL: Record<string, { badge: string; Icon: typeof Star }> = {
    pending: { badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20", Icon: Hourglass },
    confirmed: { badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", Icon: CircleCheck },
    completed: { badge: "bg-blue-500/10 text-blue-300 border-blue-500/20", Icon: Sparkles },
    cancelled: { badge: "bg-red-500/10 text-red-300 border-red-500/20", Icon: CircleX },
};


export const STATUSWITHLABEL: Record<BookingStatus, { label: string; badge: string; dot: string }> = {
  pending: { label: "Pending", badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20", dot: "bg-yellow-400" },
  confirmed: { label: "Confirmed", badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", dot: "bg-emerald-400" },
  completed: { label: "Completed", badge: "bg-blue-500/10 text-blue-300 border-blue-500/20", dot: "bg-blue-400" },
  cancelled: { label: "Cancelled", badge: "bg-red-500/10 text-red-300 border-red-500/20", dot: "bg-red-400" },
};

export const serviceNames = (b: {
  booking_services: { service: { name: string } | null }[];
}) =>
  b.booking_services.map((s) => s.service?.name).filter(Boolean).join(" + ") || "No services";


// Admin Utils
export const statusMeta = (s: string) =>
  STATUSWITHLABEL[s as BookingStatus] ?? {
    label: s,
    badge: "bg-white/5 text-gray-300 border-white/10",
    dot: "bg-gray-400",
  };

export const BOOKINGS_PATH = "/admin/bookings";
export const USERS_PATH = "/admin/users";
export const QUEUE_SIZE = 5;