import type { Booking } from "@/interfaces/booking";
import type { Review } from "@/types/review";
import BookingRow from "../../features/booking/booking-row";
import EmptyState from "../../components/empty-state";
import type { BookingCancellationReason } from "@/utils/booking-cancellation";

type BookingListProps = {
  items: Booking[];
  loading: boolean;
  emptyTitle: string;
  emptyText: string;
  userId: string;
  reviews: Record<string, Review>;
  onCancelBooking: (
    id: string,
    immediate: boolean,
    reason?: BookingCancellationReason,
    reasonDetails?: string,
  ) => Promise<void>;
  onReviewed: () => Promise<void>;
};

export default function BookingList({ items, loading, emptyTitle, emptyText, userId, reviews, onCancelBooking, onReviewed }: BookingListProps) {
  if (loading) return <div aria-busy="true" className="h-20 animate-pulse rounded-xl bg-white/5" />;
  if (items.length === 0) return <EmptyState title={emptyTitle} text={emptyText} />;
  return (
    <ul className="space-y-2">
      {items.map((b) => (
        <BookingRow
          key={b.id}
          booking={b}
          userId={userId}
          review={reviews[b.id]}
          onCancelBooking={onCancelBooking}
          onReviewed={onReviewed}
        />
      ))}
    </ul>
  );
}