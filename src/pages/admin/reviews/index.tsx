// src/pages/admin/reviews/index.tsx
import { useEffect, useState } from "react";
import { Star, Trash2, Edit2, Loader2, X } from "lucide-react";
import { listReviews, deleteReview, updateReview } from "../../../api/reviews";
import type { ReviewWithProfile } from "../../../interfaces/interface";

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
      
      // Update local state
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
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Reviews</h1>
          <p className="text-sm text-gray-400">View, edit, or delete customer reviews.</p>
        </div>
        <div className="text-sm font-semibold text-[#FF007F] bg-[#FF007F]/10 px-3 py-1.5 rounded-lg border border-[#FF007F]/20">
          Total: {reviews.length}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#FF007F]" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-center text-gray-500 py-10">No reviews found.</p>
      ) : (
        <div className="grid gap-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-[#1A1A1A] border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row gap-6 items-start"
            >
              {/* Left: User Info */}
              <div className="flex items-center gap-4 md:w-64 shrink-0">
                <img
                  src={`https://ui-avatars.com/api/?name=${review.user_profiles?.full_name || "User"}&background=random`}
                  alt="Avatar"
                  className="w-12 h-12 rounded-full border-2 border-slate-600"
                />
                <div>
                  <h4 className="text-white font-semibold">
                    {review.user_profiles?.full_name || "Anonymous"}
                  </h4>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Middle: Content */}
              <div className="flex-1 w-full">
                {review.services?.name && (
                  <span className="inline-block text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30 mb-2">
                    {review.services.name}
                  </span>
                )}
                <p className="text-sm text-gray-300 leading-relaxed">
                  {review.comment}
                </p>
                {review.image_url && (
                  <img
                    src={review.image_url}
                    alt="Attachment"
                    className="mt-3 h-24 w-auto rounded-lg object-cover border border-white/10"
                  />
                )}
              </div>

              {/* Right: Actions */}
              <div className="flex md:flex-col gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-4">
                <button
                  onClick={() => openEditModal(review)}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => setDeleteTarget(review)}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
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
          <form onSubmit={handleUpdate} className="bg-[#1A1A1A] border border-white/10 p-6 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">Edit Review</h3>
              <button type="button" onClick={() => setEditTarget(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">Rating</label>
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
                          star <= editRating ? "text-yellow-400 fill-yellow-400" : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">Comment</label>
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
                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}