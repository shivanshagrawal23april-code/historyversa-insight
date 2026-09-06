-- Premium HistoryVerse dossier data model.
-- This migration is intentionally safe to stage while public pitch mode remains
-- anonymous: persistent cross-device visual memory and reference uploads are
-- owned by an authenticated reader once durable Supabase access is restored.

create table if not exists public.reader_visual_memory (
  reader_id uuid not null references auth.users(id) on delete cascade,
  image_key text not null check (char_length(image_key) between 1 and 300),
  source_page text,
  source_provider text,
  shown_at timestamptz not null default now(),
  primary key (reader_id, image_key)
);

create index if not exists reader_visual_memory_reader_shown_idx
  on public.reader_visual_memory (reader_id, shown_at desc);

alter table public.reader_visual_memory enable row level security;

drop policy if exists "reader manages own visual memory" on public.reader_visual_memory;
create policy "reader manages own visual memory"
  on public.reader_visual_memory
  for all
  to authenticated
  using (reader_id = auth.uid())
  with check (reader_id = auth.uid());

create table if not exists public.reference_visuals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  display_name text not null check (char_length(display_name) between 1 and 180),
  status text not null default 'style_reference'
    check (status in ('style_reference', 'approved_reusable', 'banned_rejected')),
  notes text,
  analysis jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reference_visuals_owner_created_idx
  on public.reference_visuals (owner_id, created_at desc);

alter table public.reference_visuals enable row level security;

drop policy if exists "owner manages own visual references" on public.reference_visuals;
create policy "owner manages own visual references"
  on public.reference_visuals
  for all
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- No anonymous Supabase policy is granted here. Public pitch readers use the
-- browser-local no-repeat fallback until an authenticated identity is available.
notify pgrst, 'reload schema';
