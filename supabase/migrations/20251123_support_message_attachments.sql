ALTER TABLE public.support_messages
  ADD COLUMN IF NOT EXISTS attachments jsonb;

COMMENT ON COLUMN public.support_messages.attachments IS
  'Files on a support message: [{ path, fileName }] in the stl-files bucket.';
