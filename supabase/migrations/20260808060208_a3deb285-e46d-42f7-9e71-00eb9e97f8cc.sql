CREATE TABLE public.image_search_cache (
  cache_key text PRIMARY KEY,
  results jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.image_search_cache TO service_role;
ALTER TABLE public.image_search_cache ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.shown_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_key text NOT NULL,
  subject text,
  category text,
  era text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shown_images_user_recent ON public.shown_images (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.shown_images TO authenticated;
GRANT ALL ON public.shown_images TO service_role;
ALTER TABLE public.shown_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own shown images" ON public.shown_images FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);