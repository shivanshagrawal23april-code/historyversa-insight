
-- Enable pgvector for future RAG
CREATE EXTENSION IF NOT EXISTS vector;

-- Add ui_prefs to profiles for persisted panel widths
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ui_prefs jsonb NOT NULL DEFAULT '{}'::jsonb;

-- ============ SOURCES (citations) ============
CREATE TABLE public.sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text,
  year int,
  url text,
  excerpt text,
  kind text NOT NULL DEFAULT 'reference',
  confidence numeric(3,2) DEFAULT 0.75,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sources TO authenticated;
GRANT ALL ON public.sources TO service_role;
ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own sources" ON public.sources FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX sources_project_idx ON public.sources(project_id);

-- ============ NOTE VERSIONS ============
CREATE TABLE public.note_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id uuid NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body_md text NOT NULL,
  title text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.note_versions TO authenticated;
GRANT ALL ON public.note_versions TO service_role;
ALTER TABLE public.note_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own note_versions" ON public.note_versions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX note_versions_note_idx ON public.note_versions(note_id, created_at DESC);

-- ============ NOTE CITATIONS ============
CREATE TABLE public.note_citations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id uuid NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  source_id uuid NOT NULL REFERENCES public.sources(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anchor text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (note_id, source_id, anchor)
);
GRANT SELECT, INSERT, DELETE ON public.note_citations TO authenticated;
GRANT ALL ON public.note_citations TO service_role;
ALTER TABLE public.note_citations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own note_citations" ON public.note_citations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ ENTITY PLACES (lat/lng + date range) ============
CREATE TABLE public.entity_places (
  entity_id uuid PRIMARY KEY REFERENCES public.entities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lat numeric(8,5) NOT NULL,
  lng numeric(8,5) NOT NULL,
  date_start int,
  date_end int,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entity_places TO authenticated;
GRANT ALL ON public.entity_places TO service_role;
ALTER TABLE public.entity_places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own entity_places" ON public.entity_places FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ PROJECT ENTITIES (pins) ============
CREATE TABLE public.project_entities (
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, entity_id)
);
GRANT SELECT, INSERT, DELETE ON public.project_entities TO authenticated;
GRANT ALL ON public.project_entities TO service_role;
ALTER TABLE public.project_entities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own project_entities" ON public.project_entities FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ NOTE EMBEDDINGS (schema-only for RAG) ============
CREATE TABLE public.note_embeddings (
  note_id uuid PRIMARY KEY REFERENCES public.notes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  embedding vector(1536),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.note_embeddings TO authenticated;
GRANT ALL ON public.note_embeddings TO service_role;
ALTER TABLE public.note_embeddings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own note_embeddings" ON public.note_embeddings FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- updated_at triggers on new tables
CREATE TRIGGER sources_updated_at BEFORE UPDATE ON public.sources FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Note version auto-snapshot trigger: on notes UPDATE, save prior body
CREATE OR REPLACE FUNCTION public.snapshot_note_version()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF OLD.body_md IS DISTINCT FROM NEW.body_md AND length(coalesce(OLD.body_md, '')) > 0 THEN
    INSERT INTO public.note_versions (note_id, user_id, body_md, title)
    VALUES (OLD.id, OLD.user_id, OLD.body_md, OLD.title);
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER notes_snapshot_version BEFORE UPDATE ON public.notes
  FOR EACH ROW EXECUTE FUNCTION public.snapshot_note_version();
