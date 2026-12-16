import type { BookingIntent } from "@/types/booking";

export interface Booking {
  id: string;
  date: string;
  time: string;
  status: string;
  notes: string;
  created_at: string;
  ig_username: string;
  user: { full_name: string } | null;
  booking_services: {
    id: string;
    custom_image_url: string | null;
    service_id: string | null;
    service: { name: string } | null;
    design: { title: string; image_url: string } | null;
  }[];
}

// ── Global Booking Types ──────────────────────────────────────────────────
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type BookingWithIg = Booking & { ig_username?: string | null };

// ── UI Booking Types ──────────────────────────────────────────────────────────────
export type ToastVariant = "success" | "error" | "info" | "warning";
export type Filter = "all" | BookingStatus;
export type Sort = "date" | "created";

export interface User {
  id: string;
  full_name: string;
  created_at: string
  roles: {
    name: string
  }
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  service_description: string;
  description: string;
  parent_id: string | null;
  is_active: boolean;
  requires_design: boolean;
  allows_custom_upload: boolean;
}

export interface Design {
  id: string;
  slug: string;
  title: string;
  description: string;
  shape: string;
  colors: string[];
  designs: string[];
  image_url: string;
  price_cents: number | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}



export interface Time {
  id: string;
  time: string;
  is_active: boolean;
}

// src/interfaces/reviews.ts

export interface Review {
  id: string;
  user_id: string;
  booking_id: string; // 👈 Added
  service_id: string; // 👈 Added
  rating: number;
  comment: string;
  image_url: string | null;
  created_at: string;
}

// We now join BOTH user_profiles AND services
export interface ReviewWithProfile extends Review {
  user_profiles: {
    full_name: string;
  } | null;
  services: {
    name: string;
  } | null; // 👈 Added joined service data
}

export interface ReviewInput {
  bookingId: string; // 👈 Added
  serviceId: string; // 👈 Added
  rating: number;
  comment: string;
  imageFile?: File | null;
}

export interface ColumnDef<T> {
  label: string;
  key: keyof T | string;
  render?: (value: any, item: T) => React.ReactNode;
  className?: string;
}

// Gallery Interface props
export interface GalleryProps {
  bookingIntent?: BookingIntent | null;
  onIntentHandled?: () => void;
  onScrollToGallery?: () => void;
}

export interface NailData {
  id: string;
  img: string;
  title: string;
  description: string;
  shape: string;
  colors: string[];
  designs: string[];
}

