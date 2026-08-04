-- ============ CANONICAL MUSEUM CORPUS (public, read-only) ============

CREATE TABLE public.hv_figures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  years_label text NOT NULL,
  birth_year integer,
  death_year integer,
  role text NOT NULL,
  region text NOT NULL,
  era text NOT NULL,
  significance text NOT NULL,
  aura text NOT NULL,
  epigraph text,
  portrait_key text,
  sections jsonb NOT NULL DEFAULT '{}'::jsonb,
  quotes jsonb NOT NULL DEFAULT '[]'::jsonb,
  openings jsonb NOT NULL DEFAULT '[]'::jsonb,
  certainty text NOT NULL DEFAULT 'well-documented',
  importance integer NOT NULL DEFAULT 3,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hv_figures TO anon, authenticated;
GRANT ALL ON public.hv_figures TO service_role;
ALTER TABLE public.hv_figures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Corpus figures are public" ON public.hv_figures FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.hv_civilizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  span_label text NOT NULL,
  start_year integer,
  end_year integer,
  region text NOT NULL,
  era text NOT NULL,
  thesis text NOT NULL,
  pillars jsonb NOT NULL DEFAULT '[]'::jsonb,
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  counterfactual text,
  image_key text,
  certainty text NOT NULL DEFAULT 'well-documented',
  importance integer NOT NULL DEFAULT 3,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hv_civilizations TO anon, authenticated;
GRANT ALL ON public.hv_civilizations TO service_role;
ALTER TABLE public.hv_civilizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Corpus civilizations are public" ON public.hv_civilizations FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.hv_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  year integer NOT NULL,
  year_end integer,
  year_label text NOT NULL,
  category text NOT NULL,
  region text NOT NULL,
  era text NOT NULL,
  summary text NOT NULL,
  lat numeric,
  lng numeric,
  civilization_slug text,
  importance integer NOT NULL DEFAULT 3,
  certainty text NOT NULL DEFAULT 'well-documented',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hv_events TO anon, authenticated;
GRANT ALL ON public.hv_events TO service_role;
ALTER TABLE public.hv_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Corpus events are public" ON public.hv_events FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX hv_events_year_idx ON public.hv_events (year);
CREATE INDEX hv_events_region_idx ON public.hv_events (region);
CREATE INDEX hv_events_category_idx ON public.hv_events (category);

CREATE TABLE public.hv_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  lat numeric NOT NULL,
  lng numeric NOT NULL,
  start_year integer,
  end_year integer,
  region text NOT NULL,
  kind text NOT NULL DEFAULT 'city',
  blurb text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hv_places TO anon, authenticated;
GRANT ALL ON public.hv_places TO service_role;
ALTER TABLE public.hv_places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Corpus places are public" ON public.hv_places FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX hv_places_years_idx ON public.hv_places (start_year, end_year);

CREATE TABLE public.hv_relations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_kind text NOT NULL,
  source_slug text NOT NULL,
  target_kind text NOT NULL,
  target_slug text NOT NULL,
  relation text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_kind, source_slug, target_kind, target_slug, relation)
);
GRANT SELECT ON public.hv_relations TO anon, authenticated;
GRANT ALL ON public.hv_relations TO service_role;
ALTER TABLE public.hv_relations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Corpus relations are public" ON public.hv_relations FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX hv_relations_source_idx ON public.hv_relations (source_kind, source_slug);
CREATE INDEX hv_relations_target_idx ON public.hv_relations (target_kind, target_slug);

CREATE TABLE public.hv_citations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_kind text NOT NULL,
  subject_slug text NOT NULL,
  title text NOT NULL,
  author text,
  year_label text,
  kind text NOT NULL DEFAULT 'secondary',
  excerpt text,
  url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hv_citations TO anon, authenticated;
GRANT ALL ON public.hv_citations TO service_role;
ALTER TABLE public.hv_citations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Corpus citations are public" ON public.hv_citations FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX hv_citations_subject_idx ON public.hv_citations (subject_kind, subject_slug);

CREATE TRIGGER hv_figures_updated_at BEFORE UPDATE ON public.hv_figures
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER hv_civilizations_updated_at BEFORE UPDATE ON public.hv_civilizations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();