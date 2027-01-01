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

export type ReviewWithProfile = Omit<Review, "user_id" | "booking_id"> & {
  user_profiles: {
    full_name: string;
  } | null;
  services: {
    name: string;
  } | null; // 👈 Added joined service data
};

export interface ReviewInput {
  bookingId: string; // 👈 Added
  serviceId: string; // 👈 Added
  rating: number;
  comment: string;
  imageFile?: File | null;
}