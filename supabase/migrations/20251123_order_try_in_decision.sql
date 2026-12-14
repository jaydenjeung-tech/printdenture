ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS try_in_decision text,
  ADD COLUMN IF NOT EXISTS try_in_decided_at timestamptz;

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_try_in_decision_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_try_in_decision_check
  CHECK (try_in_decision IS NULL OR try_in_decision IN ('accepted', 'change'));

COMMENT ON COLUMN public.orders.try_in_decision IS
  'Practice decision after the printed try-in: accepted, or change.';
