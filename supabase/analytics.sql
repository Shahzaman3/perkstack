-- Daily counters. No request URLs, IPs, handles, or browser identifiers in clear text.
create table public.perk_activity (
  live boolean not null,
  day date not null,
  visitor text not null check (visitor ~ '^[0-9a-f]{64}$'),
  views bigint not null default 0,
  clicks bigint not null default 0,
  unlocks bigint not null default 0,
  primary key (live,day,visitor)
);
alter table public.perk_activity enable row level security;
revoke all on public.perk_activity from public,anon,authenticated;
grant select,insert,update on public.perk_activity to anon;
create policy server_activity on public.perk_activity for all to anon
 using ((select private.perkstack_server())) with check ((select private.perkstack_server()));

create function public.perk_record(p_live boolean,p_visitor text,p_event text)
returns void language sql volatile security invoker set search_path='' as $$
 insert into public.perk_activity as a(live,day,visitor,views,clicks,unlocks)
 select p_live,(now() at time zone 'UTC')::date,p_visitor,
 (p_event='view')::int,(p_event='click')::int,(p_event='unlock')::int
 where p_event in ('view','click','unlock')
 on conflict(live,day,visitor) do update set
 views=a.views+excluded.views, clicks=a.clicks+excluded.clicks, unlocks=a.unlocks+excluded.unlocks
$$;

create function public.perk_report(p_live boolean,p_days integer)
returns table(day date, visitors bigint, clickers bigint, unlocked bigint, views bigint, clicks bigint, unlocks bigint)
language sql stable security invoker set search_path='' as $$
 select a.day,count(distinct a.visitor),
 count(distinct a.visitor) filter(where a.clicks>0),
 count(distinct a.visitor) filter(where a.unlocks>0),
 coalesce(sum(a.views),0)::bigint,coalesce(sum(a.clicks),0)::bigint,coalesce(sum(a.unlocks),0)::bigint
 from public.perk_activity a
 where a.live=p_live and (p_days=0 or a.day >= (now() at time zone 'UTC')::date-(p_days-1))
 group by grouping sets ((),(a.day))
 order by a.day desc nulls first limit 31
$$;
revoke all on function public.perk_record(boolean,text,text), public.perk_report(boolean,integer) from public,anon,authenticated;
grant execute on function public.perk_record(boolean,text,text), public.perk_report(boolean,integer) to anon;
