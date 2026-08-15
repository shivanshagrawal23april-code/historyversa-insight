-- Monday pitch reliability repair.
-- The production project already contains these tables; this migration ensures the
-- Data API roles retain access and asks PostgREST to rebuild its schema cache.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table
  public.chat_threads,
  public.chat_messages,
  public.scenarios,
  public.projects,
  public.notes,
  public.bookmarks,
  public.entities,
  public.entity_edges,
  public.shared_reports,
  public.usage_events,
  public.sources,
  public.note_versions,
  public.note_citations,
  public.entity_places,
  public.project_entities,
  public.shown_images
  to anon, authenticated;

grant select on table
  public.hv_figures,
  public.hv_civilizations,
  public.hv_events,
  public.hv_places,
  public.hv_relations,
  public.hv_citations
  to anon, authenticated;

grant select, insert, update, delete on table public.image_search_cache to anon, authenticated;

notify pgrst, 'reload schema';
