-- Extend existing offer documents. No changes to the feedback table, grants or RLS.
begin;
create index if not exists offers_main_section on public.offers ((payload->>'primary'));
create index if not exists offers_more_sections on public.offers using gin ((payload->'additional'));
create index if not exists offers_topics on public.offers using gin ((payload->'topics'));
create index if not exists offers_deadline on public.offers ((payload->>'deadline')) where payload->>'deadline' <> '';
do $migration$ begin
 if not exists (select 1 from pg_constraint where conname='perkstack_sections_v2' and conrelid='public.offers'::regclass) then
 alter table public.offers add constraint perkstack_sections_v2 check (
   not (payload ? 'primary') or
   (payload->>'primary' in ('student','ai','entertainment')
    and jsonb_typeof(payload->'additional')='array'
    and (payload->'additional') <@ '["student","ai","entertainment"]'::jsonb
    and not ((payload->'additional') ? (payload->>'primary'))
    and jsonb_typeof(payload->'topics')='array'
    and jsonb_typeof(payload->'featured')='boolean'));
 end if;
end $migration$;
commit;
