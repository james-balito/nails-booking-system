CREATE OR REPLACE FUNCTION public.request_booking_cancellation(
  p_booking_id uuid,
  p_reason text,
  p_reason_details text
)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  requested_at timestamptz;
  reason_details text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to request a cancellation.';
  END IF;

  IF p_reason IS NULL OR p_reason NOT IN (
    'Schedule conflict',
    'Change of plans',
    'Illness or emergency',
    'Financial reasons',
    'Other'
  ) THEN
    RAISE EXCEPTION 'Choose a valid cancellation reason.'
      USING ERRCODE = '22023';
  END IF;

  reason_details := nullif(btrim(p_reason_details), '');
  IF p_reason = 'Other' AND reason_details IS NULL THEN
    RAISE EXCEPTION 'Please specify your cancellation reason.'
      USING ERRCODE = '22023';
  END IF;

  IF length(reason_details) > 500 THEN
    RAISE EXCEPTION 'Cancellation reason details must be 500 characters or fewer.'
      USING ERRCODE = '22023';
  END IF;

  UPDATE public.bookings
  SET
    cancellation_requested_at = now(),
    cancellation_reason = p_reason,
    cancellation_reason_details = CASE
      WHEN p_reason = 'Other' THEN reason_details
      ELSE NULL
    END
  WHERE id = p_booking_id
    AND user_id = auth.uid()
    AND date >= (now() AT TIME ZONE 'Asia/Manila')::date
    AND status = 'confirmed'
    AND cancellation_requested_at IS NULL
  RETURNING cancellation_requested_at INTO requested_at;

  IF requested_at IS NULL THEN
    RAISE EXCEPTION
      'Only upcoming confirmed bookings can request a cancellation.';
  END IF;

  RETURN requested_at;
END;
$$;

DROP FUNCTION IF EXISTS public.request_booking_cancellation(uuid, text);

CREATE OR REPLACE FUNCTION public.cancel_pending_booking(
  p_booking_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  cancelled boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to cancel a booking.';
  END IF;

  UPDATE public.bookings
  SET
    status = 'cancelled',
    cancellation_requested_at = NULL,
    cancellation_reason = NULL,
    cancellation_reason_details = NULL
  WHERE id = p_booking_id
    AND user_id = auth.uid()
    AND status = 'pending'
  RETURNING true INTO cancelled;

  IF cancelled IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Only pending bookings can be cancelled immediately.';
  END IF;

  RETURN cancelled;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_pending_booking(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cancel_pending_booking(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.cancel_pending_booking(uuid)
  TO authenticated;

NOTIFY pgrst, 'reload schema';
