// src/components/review-form.tsx
import { useEffect, useState } from "react";
import { Star, ImagePlus, X, Loader2 } from "lucide-react";
import { createReview } from "../../../../api/reviews";
import type { ReviewInput } from "../../../../interfaces/interface";

interface Props {
  userId: string;
  bookingId: string;
  serviceId: string;
  onSuccess: () => void;
}

const LABELS = ["Poor", "Fair", "Good", "Great", "Loved it"];
const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]";

export default function ReviewForm({
  userId,
  serviceId,
  bookingId,
  onSuccess,
}: Props) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create the preview and free its memory when the file changes
  useEffect(() => {
    if (!imageFile) return setPreviewUrl(null);
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return setError("Please write a comment.");

    setIsSubmitting(true);
    setError(null);

    try {
      const payload: ReviewInput = {
        bookingId,
        serviceId,
        rating,
        comment: comment.trim(),
        imageFile,
      };
      await createReview(userId, payload);
      setRating(5);
      setComment("");
      setImageFile(null);
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-white/10 bg-[#1A1A1A] p-5 sm:p-6"
    >
      <h3 className="font-serif text-xl font-bold text-white">
        How was your set?
      </h3>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              type="button"
              key={star}
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} out of 5`}
              aria-pressed={rating === star}
              className={`cursor-pointer rounded-lg p-1 ${ring}`}
            >
              <Star
                className={`h-8 w-8 ${star <= rating ? "fill-[#FF007F] text-[#FF007F]" : "text-white/20"}`}
              />
            </button>
          ))}
        </div>
        <span className="text-sm font-semibold text-gray-300">
          {LABELS[rating - 1]}
        </span>
      </div>

      <div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-label="Your review"
          placeholder="Tell us about your experience"
          rows={4}
          maxLength={500}
          required
          className="w-full resize-none rounded-xl border border-white/10 bg-black p-4 text-sm text-white placeholder:text-gray-600 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30"
        />
        <p className="mt-1 text-right text-xs text-gray-500">
          {comment.length}/500
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {previewUrl ? (
          <div className="relative w-fit">
            <img
              src={previewUrl}
              alt="Selected photo"
              className="h-20 w-20 rounded-xl border border-white/10 object-cover"
            />
            <button
              type="button"
              onClick={() => setImageFile(null)}
              aria-label="Remove photo"
              className={`absolute -right-2 -top-2 rounded-full bg-[#FF007F] p-1 text-white ${ring}`}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-black px-4 py-3 text-sm font-semibold text-gray-300 transition-colors focus-within:ring-2 focus-within:ring-[#FF007F] hover:border-[#FF007F] hover:text-white">
            <ImagePlus className="h-4 w-4" />
            Add photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
          </label>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={`flex items-center justify-center gap-2 rounded-full bg-[#FF007F] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF007F]/30 transition-all hover:bg-[#ff1a8c] active:scale-[0.98] disabled:opacity-50 ${ring}`}
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? "Sending…" : "Send review"}
        </button>
      </div>
    </form>
  );
}
