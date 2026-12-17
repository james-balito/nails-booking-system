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