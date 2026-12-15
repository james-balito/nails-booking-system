// src/pages/admin/reviews/index.tsx
import { useEffect, useState } from "react";
import { Star, Loader2, X, UserStar } from "lucide-react";
import { listReviews, deleteReview, updateReview } from "../../../api/reviews";
import type { ReviewWithProfile } from "../../../interfaces/interface";
import Header from "@/components/header";
import TableList from "@/components/data-table";

// Define the columns matching TableList's expected shape.
// (Adjust field names if your TableList expects `accessorKey` instead of `key`.)
const ReviewTable = {
  columns: [
    {
      key: "user_profiles",
      label: "Customer",
      render: (r: ReviewWithProfile) => (
        <div className="flex items-center gap-3">
          <img
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
              r.user_profiles?.full_name || "User"
            )}&background=random`}
            alt="Avatar"
            className="w-9 h-9 rounded-full border border-white/20 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {r.user_profiles?.full_name || "Anonymous"}
            </p>
            <p className="text-xs text-gray-500">
              {new Date(r.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "service",
      label: "Service",
      render: (r: ReviewWithProfile) =>
        r.services?.name ? (
          <span className="inline-block text-[11px] bg-blue-500/20 text-blue-300 px-2.5 py-1 rounded-full border border-blue-500/30 whitespace-nowrap">
            {r.services.name}
          </span>
        ) : (
          <span className="text-gray-600 text-xs">—</span>
        ),
    },
    {
      key: "rating",
      label: "Rating",
      render: (r: ReviewWithProfile) => (
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${
                i < r.rating
                  ? "text-yellow-400 fill-yellow-400"
                  : "text-slate-600"
              }`}
            />
          ))}
        </div>
      ),
    },
    {
      key: "comment",
      label: "Review",
      render: (r: ReviewWithProfile) => (
        <div className="max-w-xs">
          <p className="text-sm text-gray-300 line-clamp-2 break-words">
            {r.comment}
          </p>
          {r.image_url && (
            <img
              src={r.image_url}
              alt="Attachment"
              className="mt-2 h-12 w-16 rounded object-cover border border-white/10"
            />
          )}
        </div>
      ),
    },
  ],
};

export default function AdminReviews() {
  const [reviews, setReviews] = useState<ReviewWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [deleteTarget, setDeleteTarget] = useState<ReviewWithProfile | null>(null);
  const [editTarget, setEditTarget] = useState<ReviewWithProfile | null>(null);

  // Action loading state
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Edit form state
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const data = await listReviews();
      setReviews(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // ── Delete Handler ──
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteReview(deleteTarget.id, deleteTarget.image_url);
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      alert("Failed to delete review.");
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Edit Handler ──
  const openEditModal = (review: ReviewWithProfile) => {
    setEditTarget(review);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setIsUpdating(true);
    try {
      await updateReview(editTarget.id, {
        rating: editRating,
        comment: editComment,
      });
      setReviews((prev) =>
        prev.map((r) =>
          r.id === editTarget.id
            ? { ...r, rating: editRating, comment: editComment }
            : r
        )
      );
      setEditTarget(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update review.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Header
          icon={<UserStar />}
          header="Reviews"
          description="View, edit, or delete customer reviews."
        />
        <div className="text-sm font-semibold text-[#FF007F] bg-[#FF007F]/10 px-3 py-1.5 rounded-lg border border-[#FF007F]/20 shrink-0">
          Total Reviews: {reviews.length}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#FF007F]" />
        </div>
      ) : (
        <TableList
          {...ReviewTable}
          data={reviews}
          onEdit={openEditModal}
          onDelete={setDeleteTarget}
          useDropdown={true}
          emptyTableMessage="No reviews found."
          showIndex={false}
        />
      )}

      {/* ── DELETE MODAL ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-[#1A1A1A] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Delete Review?</h3>
            <p className="text-sm text-gray-400 mb-6">
              This action cannot be undone. This will permanently delete the review and its image.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT MODAL ── */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleUpdate}
            className="bg-[#1A1A1A] border border-white/10 p-6 rounded-2xl w-full max-w-lg shadow-2xl"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">Edit Review</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setEditRating(star)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= editRating
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">
                  Comment
                </label>
                <textarea
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  rows={4}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:ring-2 focus:ring-[#FF007F] outline-none resize-none"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="flex-1 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {isUpdating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}