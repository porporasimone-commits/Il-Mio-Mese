-- Il mio mese: una riga per giorno (key = 2026-12-14) più una riga "config"
create table if not exists public.mese_giorni (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.mese_giorni enable row level security;

create policy "leggo i miei giorni" on public.mese_giorni
  for select using (auth.uid() = user_id);
create policy "scrivo i miei giorni" on public.mese_giorni
  for insert with check (auth.uid() = user_id);
create policy "aggiorno i miei giorni" on public.mese_giorni
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cancello i miei giorni" on public.mese_giorni
  for delete using (auth.uid() = user_id);
