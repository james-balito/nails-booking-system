ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS cancellation_requested_at timestamptz;

CREATE OR REPLACE FUNCTION public.enforce_booking_advance_cutoff()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
  business_now timestamp without time zone;
  first_available_date date;
BEGIN
  business_now := now() AT TIME ZONE 'Asia/Manila';
  first_available_date := business_now::date
    + CASE
        WHEN business_now::time >= time '17:00' THEN 2
        ELSE 1
      END;

  IF NEW.date < first_available_date THEN
    RAISE EXCEPTION
      'Tomorrow appointments can only be booked before 5:00 PM Philippines time.'
      USING ERRCODE = '22023';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bookings_enforce_advance_cutoff ON public.bookings;
CREATE TRIGGER bookings_enforce_advance_cutoff
  BEFORE INSERT ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_booking_advance_cutoff();

CREATE OR REPLACE FUNCTION public.request_booking_cancellation(
  p_booking_id uuid
)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  requested_at timestamptz;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to request a cancellation.';
  END IF;

  UPDATE public.bookings
  SET cancellation_requested_at = now()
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

REVOKE ALL ON FUNCTION public.request_booking_cancellation(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.request_booking_cancellation(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.request_booking_cancellation(uuid)
  TO authenticated;
