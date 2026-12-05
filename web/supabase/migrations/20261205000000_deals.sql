-- Finished sales. The agent records each unit sold: who bought it (private), what they paid and
-- what it is worth today. Deals the agent switches on appear on the site's track record, each with
-- its own page (photos, property details, description).
create table public.deals (
  id               uuid primary key default gen_random_uuid(),
  tenant_id        uuid not null references public.tenants(id) on delete cascade,
  project_id       uuid references public.projects(id) on delete set null,
  lead_id          uuid references public.leads(id) on delete set null,
  -- Shown to visitors. Project name and area are copied from the project when one is picked, so a
  -- deal outlives its project and can describe one that is not on the site.
  unit             text not null check (char_length(unit) between 1 and 120),
  unit_ar          text check (char_length(unit_ar) <= 120),
  project_name     text check (char_length(project_name) <= 160),
  project_name_ar  text check (char_length(project_name_ar) <= 160),
  area             text check (char_length(area) <= 120),
  area_ar          text check (char_length(area_ar) <= 120),
  property_type    text check (char_length(property_type) <= 60),
  property_type_ar text check (char_length(property_type_ar) <= 60),
  bedrooms         text check (char_length(bedrooms) <= 20),
  bathrooms        text check (char_length(bathrooms) <= 20),
  size             text check (char_length(size) <= 40), -- free text, "651 sq ft"
  description      text check (char_length(description) <= 4000),
  description_ar   text check (char_length(description_ar) <= 4000),
  amenities        text[] not null default '{}',
  amenities_ar     text[] not null default '{}',
  images           text[] not null default '{}' check (cardinality(images) <= 20),
  -- Private to the agent; never returned by public_deals().
  client_name      text check (char_length(client_name) <= 160),
  client_phone     text check (char_length(client_phone) <= 40),
  notes            text check (char_length(notes) <= 4000),
  bought_price     numeric not null check (bought_price > 0),
  current_value    numeric check (current_value > 0),
  paid             numeric check (paid > 0), -- what the buyer has paid so far (off-plan)
  currency         text not null default 'AED' check (char_length(currency) <= 8),
  closed_on        date not null,
  valued_on        date, -- day current_value was last set
  show_on_site     boolean not null default false,
  show_price       boolean not null default false,
  -- What the unit is on the site for today, chosen by the agent: 'sale' ("Available to buy") or
  -- 'rent' ("Available for rent"). Required; shown on every card.
  availability     text not null default 'sale' check (availability in ('sale', 'rent')),
  created_at       timestamptz not null default now()
);
create index deals_tenant_closed_idx on public.deals(tenant_id, closed_on desc);
create index deals_lead_idx on public.deals(lead_id) where lead_id is not null;

-- Members only. There is no public read policy on purpose: visitors never select from this table,
-- they go through public_deals() below.
alter table public.deals enable row level security;
create policy deals_member_all on public.deals
  for all using (public.is_member(tenant_id)) with check (public.is_member(tenant_id));

-- What a site may show. Security definer, so it is the only door visitors have: it returns the deals
-- the agent switched on, for published sites, without client details, and with amounts blanked
-- unless the agent chose to show the price. The percentage gain is always returned; on its own it
-- gives away no amounts. A deal with no photos of its own borrows its project's, when that is published.
create or replace function public.public_deals(t uuid)
returns table (
  id uuid, unit text, unit_ar text, project_name text, project_name_ar text, area text, area_ar text,
  property_type text, property_type_ar text, bedrooms text, bathrooms text, size text,
  description text, description_ar text, amenities text[], amenities_ar text[], images text[],
  project_id uuid, currency text, closed_on date, valued_on date,
  growth numeric, bought_price numeric, current_value numeric, paid numeric, availability text
)
language sql stable security definer set search_path = public as $$
  select d.id, d.unit, d.unit_ar, d.project_name, d.project_name_ar, d.area, d.area_ar,
    d.property_type, d.property_type_ar, d.bedrooms, d.bathrooms, d.size,
    d.description, d.description_ar, d.amenities, d.amenities_ar,
    case when cardinality(d.images) > 0 then d.images else coalesce(p.images, '{}') end,
    p.id, d.currency, d.closed_on, d.valued_on,
    case when d.current_value is not null then round((d.current_value - d.bought_price) / d.bought_price, 4) end,
    case when d.show_price then d.bought_price end,
    case when d.show_price then d.current_value end,
    case when d.show_price then d.paid end,
    d.availability
  from public.deals d
  join public.tenants tn on tn.id = d.tenant_id and tn.published
  left join public.projects p on p.id = d.project_id and p.published
  where d.tenant_id = t and d.show_on_site
  order by d.closed_on desc, d.created_at desc
  limit 200;
$$;
revoke all on function public.public_deals(uuid) from public;
grant execute on function public.public_deals(uuid) to anon, authenticated, service_role;
