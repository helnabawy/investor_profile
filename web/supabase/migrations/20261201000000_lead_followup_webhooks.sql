-- Lead follow-up: a private note and a follow-up date per lead (members already update leads via RLS).
alter table public.leads
  add column notes text check (char_length(notes) <= 4000),
  add column follow_up_on date;
create index leads_follow_up_idx on public.leads(tenant_id, follow_up_on) where follow_up_on is not null;

-- Outbound webhook for new leads (CRM, Zapier, Make…). Kept out of public.tenants on purpose: that
-- table is readable by anyone for published sites, and the signing secret must never be.
create table public.tenant_integrations (
  tenant_id      uuid primary key references public.tenants(id) on delete cascade,
  webhook_url    text check (webhook_url is null or (webhook_url ~ '^https://' and char_length(webhook_url) <= 500)),
  webhook_secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  updated_at     timestamptz not null default now()
);
alter table public.tenant_integrations enable row level security;
create policy tenant_integrations_member_all on public.tenant_integrations
  for all using (public.is_member(tenant_id)) with check (public.is_member(tenant_id));
create trigger tenant_integrations_touch before update on public.tenant_integrations
  for each row execute function public.touch_updated_at();
