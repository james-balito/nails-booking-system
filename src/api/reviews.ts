// src/api/reviews.ts
import { supabase } from "../config/supabaseClient";
import type { ReviewWithProfile } from "../interfaces/booking"; // Adjust path if needed
import { convertToWebp, MAX_INPUT_BYTES, ALLOWED_MIMES } from "../utils/image";
import { toast } from "@/components/toast";

const BUCKET_NAME = "review-images";

/**
 * Check if a review already exists for a specific booking.
 * Returns the review row if it exists, or null if it doesn't.
 */
export async function getReviewableBooking(bookingId: string) {
    const { data, error } = await supabase
        .from("reviews")
        .select("id")
        .eq("booking_id", bookingId)
        .maybeSingle();

    if (error) throw error;
    return data; // { id: string } | null
}

/**
 * Fetch all reviews, joined with user profiles and service names.
 */
export async function listReviews(): Promise<ReviewWithProfile[]> {
    const { data, error } = await supabase
        .from("reviews")
        .select(`
      id,
      user_id,
      booking_id,
      service_id,
      rating,
      comment,
      image_url,
      created_at,
      user_profiles(full_name),
      services(name)
    `)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data as unknown as ReviewWithProfile[];
}

/**
 * Create a new review with image upload support.
 */
export async function createReview(
    userId: string,
    input: {
        bookingId: string;
        serviceId: string;
        rating: number;
        comment: string;
        imageFile?: File | null;
    }
) {
    let imageUrl: string | null = null;
    const file = input.imageFile;

    if (file) {
        if (file.size > MAX_INPUT_BYTES) throw new Error("Image is too large (max 15 MB).");
        if (!ALLOWED_MIMES.includes(file.type)) throw new Error("Unsupported image type.");

        const { blob } = await convertToWebp(file);
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;

        const { error: uploadError } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (uploadError) throw uploadError;

        imageUrl = supabase.storage.from(BUCKET_NAME).getPublicUrl(path).data.publicUrl;
    }

    const { data, error } = await supabase
        .from("reviews")
        .insert({
            user_id: userId,
            booking_id: input.bookingId,
            service_id: input.serviceId || null,
            rating: input.rating,
            comment: input.comment,
            image_url: imageUrl,
        })
        .select()
        .single();

         toast.success("Review sent!", "The review has been created");

    if (error) throw error;
    return data;
}
/**
 * Update an existing review.
 */
export async function updateReview(
    reviewId: string,
    updates: { rating?: number; comment?: string }
) {
    const { data, error } = await supabase
        .from("reviews")
        .update(updates)
        .eq("id", reviewId)
        .select()
        .single();
     toast.success("Review updated successfully", "The review has been updated");
    if (error) throw error;
    return data;
}

/**
 * Delete a review and its associated image (if any).
 */
export async function deleteReview(reviewId: string, imageUrl: string | null) {
    console.log("🗑️ deleteReview called with ID:", reviewId);

    if (imageUrl) {
        const marker = `/${BUCKET_NAME}/`;
        const idx = imageUrl.indexOf(marker);
        const filePath = idx !== -1 ? imageUrl.slice(idx + marker.length) : null;
        console.log("🖼️ Attempting to remove image path:", filePath);

        if (filePath) {
            const { error: storageError } = await supabase.storage
                .from(BUCKET_NAME)
                .remove([filePath]);
            if (storageError) console.error("Image delete error:", storageError);
        }
    }

    const { data, error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", reviewId)
        .select();

    toast.success("Review deleted successfully", "The review has been deleted");
    if (error) throw error;
    if (!data || data.length === 0) {
        throw new Error("Delete failed: 0 rows affected (RLS or ID mismatch).");
    }
}