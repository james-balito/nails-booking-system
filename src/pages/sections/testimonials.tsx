import { useEffect, useState } from "react";
import { listReviews } from "../../api/reviews";
import type { ReviewWithProfile } from "../../interfaces/review";

// Defined at module level so it isn't recreated on every render
function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div
      className="flex gap-1"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={
            n <= Math.round(value) ? "text-[#FF007F]" : "text-white/15"
          }
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function TestimonialsSection({
  onBookClick,
}: {
  onBookClick: () => void;
}) {
  const [reviews, setReviews] = useState<ReviewWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await listReviews();
        if (!cancelled) setReviews(data);
      } catch (err) {
        console.error("Failed to load reviews:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleReviews = reviews.slice(0, 6);
  const count = visibleReviews.length;

  // Average rating from the reviews actually shown (fall back to 5.0 if none)
  const avgValue =
    count > 0
      ? visibleReviews.reduce((sum, r) => sum + r.rating, 0) / count
      : 5 ;
  const avgRating = avgValue.toFixed(1);

  // Choose grid layout based on how many reviews we actually have
  const gridCols =
    count === 1
      ? "grid-cols-1 max-w-md mx-auto"
      : count === 2
        ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
        : count === 3
          ? "grid-cols-1 sm:grid-cols-3 max-w-5xl mx-auto"
          : count === 4
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto"
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  // Only stagger when a full 6-card, 3-column desktop grid is showing
  const staggerEnabled = count === 6;

  return (
    <section className={`${reviews.length === 0 && "flex justify-center items-start"} ${reviews.length > 6 && "min-h-screen flex justify-center items-start"} border-t-1 border-white/10 py-12 sm:py-16 bg-[#0A0A0A] relative overflow-hidden border-b-1`}>
      {/* Subtle background glow — sized to the section, not fixed height */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[800px] max-w-full h-full bg-[#FF007F]/5 blur-[120px] rounded-full"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <span className="text-[#FF007F] flex items-center uppercase font-bold text-xs sm:text-sm tracking-widest mb-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mr-2"
                aria-hidden="true"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Client Reviews
            </span>
            <h2 className="playfair-display-header text-3xl sm:text-4xl md:text-5xl font-bold text-white">
              Trusted by the{" "}
              <span className="text-[#FF007F] italic font-thin">Best</span>
            </h2>
          </div>

          {/* Rating summary */}
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-6 py-4 rounded-2xl shrink-0">
            <div className="text-4xl font-black text-white">{avgRating}</div>
            <div>
              <div className="mb-1">
                <Stars value={avgValue} />
              </div>
              <p className="text-xs text-gray-400 font-medium">
                {count > 0
                  ? `Based on ${count} review${count === 1 ? "" : "s"}`
                  : "Be the first to review"}
              </p>
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-[#1A1A1A] p-8 rounded-3xl border border-white/5 animate-pulse min-h-[220px]"
              >
                <div className="h-8 w-8 rounded bg-white/5 mb-6" />
                <div className="h-4 w-full rounded bg-white/5 mb-2" />
                <div className="h-4 w-5/6 rounded bg-white/5 mb-2" />
                <div className="h-4 w-2/3 rounded bg-white/5 mb-8" />
                <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-white/5" />
                  <div className="flex-1">
                    <div className="h-3 w-24 rounded bg-white/5 mb-2" />
                    <div className="h-2 w-16 rounded bg-white/5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : count === 0 ? (
          <p className="text-center text-gray-500 text-sm py-10">
            No reviews yet.
          </p>
        ) : (
          <div
            className={`grid ${gridCols} gap-6 ${
              staggerEnabled ? "lg:pb-8" : ""
            }`}
          >
            {visibleReviews.map((review, index) => {
              const isStaggered =
                staggerEnabled && (index === 1 || index === 4);

              return (
                <div
                  key={review.id}
                  className={`bg-[#1A1A1A] p-8 rounded-3xl border border-white/5 hover:border-[#FF007F]/40 hover:shadow-[0_0_40px_-8px_rgba(255,0,127,0.35)] transition-all duration-300 group flex flex-col ${
                    isStaggered ? "lg:translate-y-8" : ""
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="text-[#FF007F]/20 mb-6 group-hover:text-[#FF007F]/40 transition-colors"
                    aria-hidden="true"
                  >
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>

                  <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-8 flex-grow">
                    &ldquo;{review.comment}&rdquo;
                  </p>

                  {review.image_url && (
                    <img
                      src={review.image_url}
                      alt=""
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover rounded-xl border border-white/10 mb-6"
                    />
                  )}

                  <div className="flex items-center gap-4 mt-auto">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF007F]/30 to-[#FF007F]/5 border border-[#FF007F]/20 text-[#FF007F] flex items-center justify-center font-bold text-lg shrink-0">
                      {review.user_profiles?.full_name
                        ?.charAt(0)
                        .toUpperCase() ?? "?"}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-white font-bold text-sm sm:text-base truncate">
                        {review.user_profiles?.full_name}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-[#FF007F]"
                          aria-hidden="true"
                        >
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        <Stars value={review.rating} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CTA */}
        <div className="mt-10 lg:mt-14 text-center">
          <p className="text-gray-400 text-sm mb-4">
            Ready to experience the GlossX standard?
          </p>
          <button
            type="button"
            onClick={onBookClick}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-[#FF007F]/50 text-white font-bold uppercase tracking-wider rounded-full hover:bg-[#FF007F] hover:border-[#FF007F] hover:shadow-[0_0_40px_-8px_rgba(255,0,127,0.35)] transition-all duration-300 group"
          >
            Book Your First Set
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="group-hover:translate-x-1 transition-transform"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}