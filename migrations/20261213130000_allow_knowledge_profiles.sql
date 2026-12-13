alter table public.planner_items drop constraint if exists planner_items_kind_check;
alter table public.planner_items add constraint planner_items_kind_check check (kind in ('tasks', 'projects', 'notes', 'files', 'reminders', 'knowledge', 'profiles'));
