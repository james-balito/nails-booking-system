import type { NailData, Service } from "@/interfaces"
import type { AdditionalClient } from "@/types";

export interface Booking {
  id: string;
  date: string;
  time: string;
  status: string;
  cancellation_requested_at?: string | null;
  cancellation_reason?: string | null;
  cancellation_reason_details?: string | null;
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

export interface UserBooking {
  id: string;
  date: string;
  time: string;
  status: string;
  cancellation_requested_at?: string | null;
  cancellation_reason?: string | null;
  cancellation_reason_details?: string | null;
  notes: string;
  created_at: string;
  booking_services: {
    id: string;
    service_id: string | null;
    custom_image_url: string | null;
    ig_username: string | null;
    client_label: string | null;
    service: { name: string } | null;
    design: { title: string; image_url: string } | null;
  }[];
}


export interface Time {
  id: string;
  time: string;
  is_active: boolean;
}

export interface BookingDraft {
  selectedServices: Service[];
  selectedDesign: NailData | null;
  selectedDate: string;
  selectedTime: string;
  igUsername: string;
  customImage: File[] | null;
  clients: AdditionalClient[];
  igConfirmed: boolean;
  agreeToTerms: boolean;
}

export interface BookingSuccessDetails {
  date: string;
  time: string;
  services: Service[];
  clientCount: number;
  igUsername: string;
}

export interface BookingSuccessPageProps {
  open: boolean;
  details: BookingSuccessDetails | null;
  onClose: () => void;
}

export interface BuildRowsInput {
  bookingId: string;
  services: Service[];
  selectedServices: Service[];
  selectedDesign: NailData | null;
  igUsername: string;
  clients: AdditionalClient[];
  uploadedImageUrls: Record<string, string[]>;
}

export interface BookingServiceRow {
  booking_id: string;
  service_id: string;
  design_id: string | null;
  custom_image_url: string | null;
  ig_username: string;
  client_label: string;
}



