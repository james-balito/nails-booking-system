ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS cancellation_reason_details text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'bookings_cancellation_reason_details_check'
      AND conrelid = 'public.bookings'::regclass
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT bookings_cancellation_reason_details_check
      CHECK (
        cancellation_reason_details IS NULL
        OR (
          length(btrim(cancellation_reason_details)) BETWEEN 1 AND 500
        )
      );
  END IF;
END;
$$;

DROP FUNCTION IF EXISTS public.request_booking_cancellation(uuid, text);

CREATE FUNCTION public.request_booking_cancellation(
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
    AND status IN ('pending', 'confirmed')
    AND cancellation_requested_at IS NULL
  RETURNING cancellation_requested_at INTO requested_at;

  IF requested_at IS NULL THEN
    RAISE EXCEPTION
      'This booking is not eligible for a cancellation request.';
  END IF;

  RETURN requested_at;
END;
$$;

REVOKE ALL ON FUNCTION public.request_booking_cancellation(uuid, text, text)
  FROM PUBLIC;
REVOKE ALL ON FUNCTION public.request_booking_cancellation(uuid, text, text)
  FROM anon;
GRANT EXECUTE ON FUNCTION public.request_booking_cancellation(uuid, text, text)
  TO authenticated;
