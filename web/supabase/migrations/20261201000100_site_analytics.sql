-- Cookieless visit counts for agent sites. One row per page view or WhatsApp tap.
-- `visitor` is a hash of IP + browser + site + day, keyed with a server secret: it counts unique
-- visitors within a day and cannot follow anyone across days. Rows are written by the server only.
create table public.site_events (
  id          bigint generated always as identity primary key,
  tenant_id   uuid not null references public.tenants(id) on delete cascade,
  day         date not null default (now() at time zone 'Asia/Dubai')::date,
  kind        text not null check (kind in ('view', 'whatsapp')),
  path        text not null check (char_length(path) <= 300),
  project_id  uuid references public.projects(id) on delete set null,
  referrer    text check (char_length(referrer) <= 120),
  locale      text check (locale in ('en', 'ar')),
  visitor     text not null check (char_length(visitor) <= 40),
  created_at  timestamptz not null default now()
);
create index site_events_tenant_day_idx on public.site_events(tenant_id, day);
alter table public.site_events enable row level security;
create policy site_events_member_read on public.site_events for select using (public.is_member(tenant_id));

-- Totals for the dashboard's Analytics screen, computed in the database (a busy site has more rows
-- than one API response returns). Security invoker: the RLS policy above limits it to members.
create or replace function public.site_stats(t uuid, since date)
returns json language sql stable security invoker set search_path = public as $$
  with e as (select * from public.site_events where tenant_id = t and day >= since)
  select json_build_object(
    'visitors', (select count(distinct (day, visitor)) from e where kind = 'view'),
    'views',    (select count(*) from e where kind = 'view'),
    'whatsapp', (select count(*) from e where kind = 'whatsapp'),
    'daily', (select coalesce(json_agg(d order by d.day), '[]'::json) from (
      select day, count(distinct visitor) filter (where kind = 'view') as visitors, count(*) filter (where kind = 'view') as views
      from e group by day) d),
    'projects', (select coalesce(json_agg(p), '[]'::json) from (
      select project_id as id, count(*) as views, count(distinct (day, visitor)) as visitors
      from e where kind = 'view' and project_id is not null group by project_id order by 3 desc, 2 desc limit 8) p),
    'pages', (select coalesce(json_agg(p), '[]'::json) from (
      select path, count(*) as views from e where kind = 'view' and project_id is null group by path order by 2 desc limit 8) p),
    'referrers', (select coalesce(json_agg(r), '[]'::json) from (
      select referrer as host, count(distinct (day, visitor)) as visitors from e where kind = 'view' and referrer is not null group by referrer order by 2 desc limit 8) r)
  );
$$;
grant execute on function public.site_stats(uuid, date) to authenticated;
