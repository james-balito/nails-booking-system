import supabase from "../config/supabaseClient";
import type { UserBooking } from "@/interfaces/booking";

export async function listAllBookings() {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id,
      date,
      time,
      status,
      notes,
      created_at,
      ig_username,
      user:user_profiles!bookings_user_profile_fkey ( id, full_name ),
      booking_services (
        *,
        service:services(*),
        design:designs(*)
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function listUserBookings(userId: string): Promise<UserBooking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id,
      date,
      time,
      status,
      notes,
      created_at,
      booking_services (
        id,
        service_id,
        custom_image_url,
        ig_username,
        client_label,
        service:services ( name ),
        design:designs ( title, image_url )
      )
    `)
    .eq("user_id", userId)
    .order("date", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as UserBooking[];
}

export async function updateBookingStatus(id: string, status: string) {
  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateBookingDetails(id: string, updates: { date?: string; time?: string; notes?: string, status?: string, ig_username?: string }) {
  const { data, error } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteBooking(id: string) {
  // 1. Delete related services first (due to foreign key constraints)
  const { error: servicesError } = await supabase
    .from("booking_services")
    .delete()
    .eq("booking_id", id);

  if (servicesError) throw servicesError;

  // 2. Delete the main booking
  const { error: bookingError } = await supabase
    .from("bookings")
    .delete()
    .eq("id", id);

  if (bookingError) throw bookingError;
}