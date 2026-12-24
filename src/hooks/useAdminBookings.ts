import { useCallback, useEffect, useState } from "react";
import supabase from "@/config/supabaseClient";
import { listAllBookings } from "@/api/bookings";
import type { Booking } from "@/interfaces/booking";
import type { BookingStatus } from "@/types/booking";

export function useAdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeclineId, setConfirmDeclineId] = useState<string | null>(null);

  // ── Load ────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllBookings();
      setBookings(data as unknown as Booking[]);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ── Optimistic status update with rollback ──────────────────────────────
  const updateStatus = useCallback(
    async (id: string, status: BookingStatus) => {
      const snapshot = bookings; // capture for rollback
      setUpdatingId(id);
      setBookings((prev) =>
        prev.map((x) => (x.id === id ? { ...x, status } : x)),
      );

      const { error: err } = await supabase
        .from("bookings")
        .update({ status })
        .eq("id", id);

      setUpdatingId(null);
      setConfirmDeclineId(null);

      if (err) {
        setBookings(snapshot); // rollback
        return { ok: false as const, message: err.message };
      }
      return { ok: true as const, status };
    },
    [bookings],
  );

  return {
    bookings,
    loading,
    error,
    load,
    updateStatus,
    updatingId,
    confirmDeclineId,
    setConfirmDeclineId,
  };
}