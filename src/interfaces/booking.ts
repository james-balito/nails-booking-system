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


export interface Time {
  id: string;
  time: string;
  is_active: boolean;
}



