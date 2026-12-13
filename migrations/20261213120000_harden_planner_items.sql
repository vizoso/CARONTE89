alter table public.planner_items
  add column if not exists updated_at timestamptz not null default now();

create or replace function public.touch_planner_item_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists planner_items_touch_updated_at on public.planner_items;
create trigger planner_items_touch_updated_at
before update on public.planner_items
for each row execute function public.touch_planner_item_updated_at();

create index if not exists planner_items_owner_kind_created_idx
  on public.planner_items (owner_id, kind, created_at desc);

create index if not exists planner_items_body_gin_idx
  on public.planner_items using gin (body);
