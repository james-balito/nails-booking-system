import type { BookingIntent } from "./booking";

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