import type { BookingIntent } from "@/types/booking";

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
