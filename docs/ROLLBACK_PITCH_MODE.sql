-- Run after the Monday pitch to remove temporary anonymous demo policies.
DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'scenarios','chat_threads','chat_messages','projects','notes','bookmarks',
    'entities','entity_edges','shared_reports','usage_events','sources',
    'note_versions','note_citations','entity_places','project_entities',
    'note_embeddings','shown_images'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS pitch_demo_anon ON public.%I', t);
  END LOOP;
END $$;
DROP POLICY IF EXISTS pitch_demo_cache ON public.image_search_cache;
