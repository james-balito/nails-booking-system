import supabase from "@/config/supabaseClient";
import type { Service, BookingDraft } from "@/interfaces";
import { cleanIg } from "@/utils";
import { validateBooking } from "./validate-booking";
import { uploadInspirationImages } from "./upload-inspiration-image";
import { buildBookingServiceRows } from "./build-booking-service-rows";

export interface SubmitBookingInput extends BookingDraft {
  userId: string;
  notes: string;
  services: Service[];
}

export type SubmitBookingResult =
  | { ok: true; bookingId: string }
  | { ok: false; errors: Record<string, string> };

export async function submitBooking(
  input: SubmitBookingInput,
): Promise<SubmitBookingResult> {
  const errors = validateBooking(input);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const {
    userId,
    services,
    selectedServices,
    selectedDesign,
    selectedDate,
    selectedTime,
    notes,
    igUsername,
    customImage,
    clients,
  } = input;

  const ig = cleanIg(igUsername);
  const primaryWantsCustom = selectedServices.some(
    (s) => s.slug === "custom",
  );

  const uploadedImageUrls = await uploadInspirationImages({
    userId,
    primaryCustomImage: customImage,
    primaryWantsCustom,
    clients,
  });

  const { data: booking, error: dbError } = await supabase
    .from("bookings")
    .insert({
      user_id: userId,
      date: selectedDate,
      time: selectedTime,
      notes,
      ig_username: ig,
      agreed_to_terms: true,
    })
    .select()
    .single();

  if (dbError) {
    if (
      dbError.code === "23505" &&
      dbError.message.includes("bookings_unique_active_date_time")
    ) {
      throw new Error(
        "That appointment time was just booked. Please choose another time.",
      );
    }

    console.error("bookings insert failed:", dbError);
    throw dbError;
  }

  const rows = buildBookingServiceRows({
    bookingId: booking.id,
    services,
    selectedServices,
    selectedDesign,
    igUsername,
    clients,
    uploadedImageUrls,
  });

  const { data: insertedServices, error: junctionError } = await supabase
    .from("booking_services")
    .insert(rows)
    .select();

  if (junctionError) {
    await supabase.from("bookings").delete().eq("id", booking.id);
    throw junctionError;
  }

  if (!insertedServices || insertedServices.length === 0) {
    await supabase.from("bookings").delete().eq("id", booking.id);
    throw new Error("Booking was saved but no services were attached.");
  }

  return { ok: true, bookingId: booking.id };
}