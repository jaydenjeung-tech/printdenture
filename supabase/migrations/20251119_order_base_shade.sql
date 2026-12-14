-- Pink denture base the print resin comes in: Original, Light, or Dark.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS base_shade text;

COMMENT ON COLUMN public.orders.base_shade IS 'Denture base shade: Original, Light, or Dark.';
