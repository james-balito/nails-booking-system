import { Star, Hourglass, CircleCheck, Sparkles, CircleX } from "lucide-react";
import type { Booking } from "@/interfaces/booking";

export const STATUS: Record<string, { badge: string; Icon: typeof Star }> = {
    pending: { badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20", Icon: Hourglass },
    confirmed: { badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", Icon: CircleCheck },
    completed: { badge: "bg-blue-500/10 text-blue-300 border-blue-500/20", Icon: Sparkles },
    cancelled: { badge: "bg-red-500/10 text-red-300 border-red-500/20", Icon: CircleX },
};


export const serviceNames = (b: Booking) =>
  b.booking_services.map((s) => s.service?.name).filter(Boolean).join(" + ") || "No services";