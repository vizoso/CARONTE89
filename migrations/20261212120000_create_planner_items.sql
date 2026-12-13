create table public.planner_items (
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  kind text not null check (kind in ('tasks', 'projects', 'notes', 'reminders')),
  id text not null,
  body jsonb not null check (jsonb_typeof(body) = 'object'),
  created_at timestamptz not null default now(),
  primary key (owner_id, kind, id)
);

alter table public.planner_items enable row level security;

create policy planner_items_owner on public.planner_items
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.planner_items to authenticated;
