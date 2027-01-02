import type { Booking } from "@/interfaces/booking";

// For gallery booking selection
export type BookingIntent = {
  target: "Selection" | "BespokeSelection" | "Removal" | "Custom";
  serviceName?: string;
  serviceSlug?: string;
  nonce: number;
};

// For Another CLient Choice Services
export type ClientServiceChoice = "collection" | "custom" | "removal";

export type AdditionalClient = {
  id: string;
  ig_username: string;
  custom_image: File[] | null;
  design_id: string | null;
  services: ClientServiceChoice[];
  ig_confirmed: boolean;
};

export type BookingScreen =
  | "Selection"
  | "BespokeSelection"
  | "Removal"
  | "Custom"
  | "Form"
  | null;


// ── Global Booking Types ──────────────────────────────────────────────────
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type BookingWithIg = Booking & { ig_username?: string | null };

// ── UI Booking Types ──────────────────────────────────────────────────────────────
export type ToastVariant = "success" | "error" | "info" | "warning";
export type Filter = "all" | "cancellation_requested" | BookingStatus;
export type Sort = "date" | "created";


