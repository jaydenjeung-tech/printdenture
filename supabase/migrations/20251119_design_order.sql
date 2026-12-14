-- Design work order filled by PrintDenture admin before a case is assigned to the design partner.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS design_order jsonb;

COMMENT ON COLUMN public.orders.design_order IS
  'Design outsource work order: service, print/milling, express, jaw, shade, occlusion, directions.';
