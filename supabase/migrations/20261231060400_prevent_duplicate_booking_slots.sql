DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.bookings
    WHERE status IS NULL OR status IN ('pending', 'confirmed')
    GROUP BY date, time
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'Active bookings already share a date and time; resolve duplicates before applying this migration.';
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS bookings_unique_active_date_time
  ON public.bookings (date, time)
  WHERE status IS NULL OR status IN ('pending', 'confirmed');
