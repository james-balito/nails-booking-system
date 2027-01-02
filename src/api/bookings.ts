import supabase from "../config/supabaseClient";
import type { UserBooking } from "@/interfaces/booking";
import type { BookingCancellationReason } from "@/utils/booking-cancellation";

let cancellationTimestampColumnAvailable = true;
let cancellationReasonColumnAvailable = true;
let cancellationReasonDetailsColumnAvailable = true;

function bookingSelection(
  includeCancellationTimestamp: boolean,
  includeCancellationReason: boolean,
  includeCancellationReasonDetails: boolean,
  userView: boolean,
) {
  const cancellationFields = [
    includeCancellationTimestamp ? "cancellation_requested_at" : null,
    includeCancellationReason ? "cancellation_reason" : null,
    includeCancellationReasonDetails ? "cancellation_reason_details" : null,
  ]
    .filter(Boolean)
    .join(",\n      ");

  const bookingDetails = userView
    ? `
      booking_services (
        id,
        service_id,
        custom_image_url,
        ig_username,
        client_label,
        service:services ( name ),
        design:designs ( title, image_url )
      )
    `
    : `
      ig_username,
      user:user_profiles!bookings_user_profile_fkey ( id, full_name ),
      booking_services (
        *,
        service:services(*),
        design:designs(*)
      )
    `;

  return `
      id,
      date,
      time,
      status,
      ${cancellationFields ? `${cancellationFields},` : ""}
      notes,
      created_at,
      ${bookingDetails}
    `;
}

function isMissingColumn(
  error: { code: string; message: string },
  column: string,
) {
  return (
    (error.code === "PGRST204" || error.code === "42703") &&
    error.message.includes(column)
  );
}

async function queryBookings(columns: string, userId?: string) {
  if (userId) {
    return supabase
      .from("bookings")
      .select(columns)
      .eq("user_id", userId)
      .order("date", { ascending: false });
  }

  return supabase
    .from("bookings")
    .select(columns)
    .order("created_at", { ascending: false });
}

async function loadBookings(userId?: string) {
  let includeCancellationTimestamp = true;
  let includeCancellationReason = true;
  let includeCancellationReasonDetails = true;

  while (true) {
    const { data, error } = await queryBookings(
      bookingSelection(
        includeCancellationTimestamp,
        includeCancellationReason,
        includeCancellationReasonDetails,
        Boolean(userId),
      ),
      userId,
    );

    if (!error) {
      if (!data) throw new Error("Booking query returned no data.");
      return data;
    }

    if (
      includeCancellationReasonDetails &&
      isMissingColumn(error, "cancellation_reason_details")
    ) {
      includeCancellationReasonDetails = false;
      cancellationReasonDetailsColumnAvailable = false;
      console.warn(
        "Supabase is missing the cancellation_reason_details column. Bookings are shown without Other-reason details; apply the latest cancellation migration.",
      );
      continue;
    }

    if (
      includeCancellationReason &&
      isMissingColumn(error, "cancellation_reason")
    ) {
      includeCancellationReason = false;
      cancellationReasonColumnAvailable = false;
      console.warn(
        "Supabase is missing the cancellation_reason column. Bookings are shown without cancellation reasons; apply the cancellation-reasons migration.",
      );
      continue;
    }

    if (
      includeCancellationTimestamp &&
      isMissingColumn(error, "cancellation_requested_at")
    ) {
      includeCancellationTimestamp = false;
      includeCancellationReason = false;
      cancellationTimestampColumnAvailable = false;
      cancellationReasonColumnAvailable = false;
      console.warn(
        "Supabase is missing the cancellation request columns. Bookings are shown without cancellation request details; apply the cancellation migrations.",
      );
      continue;
    }

    throw error;
  }
}

export async function listAllBookings() {
  return loadBookings();
}


export async function listUserBookings(userId: string): Promise<UserBooking[]> {
  const data = await loadBookings(userId);
  return data as unknown as UserBooking[];
}

export async function updateBookingStatus(id: string, status: string) {
  const updates: {
    status: string;
    cancellation_requested_at?: null;
    cancellation_reason?: null;
    cancellation_reason_details?: null;
  } = { status };
  if (cancellationTimestampColumnAvailable) {
    updates.cancellation_requested_at = null;
  }
  if (cancellationReasonColumnAvailable) {
    updates.cancellation_reason = null;
  }
  if (cancellationReasonDetailsColumnAvailable) {
    updates.cancellation_reason_details = null;
  }

  const { data, error } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function requestBookingCancellation(
  bookingId: string,
  reason: BookingCancellationReason,
  reasonDetails: string,
) {
  if (
    !cancellationTimestampColumnAvailable ||
    !cancellationReasonColumnAvailable
  ) {
    throw new Error(
      "Cancellation requests are unavailable until the Supabase cancellation migrations are applied.",
    );
  }

  if (!cancellationReasonDetailsColumnAvailable && reason === "Other") {
    throw new Error(
      "The latest Supabase migration is required to send details for the Other cancellation reason.",
    );
  }

  if (cancellationReasonDetailsColumnAvailable) {
    const result = await supabase.rpc("request_booking_cancellation", {
      p_booking_id: bookingId,
      p_reason: reason,
      p_reason_details: reasonDetails,
    });

    if (!result.error) return result.data as string;
    if (result.error.code !== "PGRST202" || reason === "Other") {
      if (result.error.code === "PGRST202" && reason === "Other") {
        throw new Error(
          "The latest Supabase cancellation migration is required to submit an Other reason.",
        );
      }
      throw result.error;
    }
  }

  const result = await supabase.rpc("request_booking_cancellation", {
    p_booking_id: bookingId,
    p_reason: reason,
  });
  if (result.error) throw result.error;
  return result.data as string;
}

export async function updateBookingDetails(
  id: string,
  updates: {
    date?: string;
    time?: string;
    notes?: string;
    status?: string;
    ig_username?: string;
    cancellation_requested_at?: string | null;
    cancellation_reason?: string | null;
    cancellation_reason_details?: string | null;
  },
) {
  const safeUpdates = { ...updates };
  if (!cancellationTimestampColumnAvailable) {
    delete safeUpdates.cancellation_requested_at;
  }
  if (!cancellationReasonColumnAvailable) {
    delete safeUpdates.cancellation_reason;
  }
  if (!cancellationReasonDetailsColumnAvailable) {
    delete safeUpdates.cancellation_reason_details;
  }

  const { data, error } = await supabase
    .from("bookings")
    .update(safeUpdates)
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