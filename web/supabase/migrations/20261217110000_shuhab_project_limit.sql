-- Shuhab's Free site can hold up to 100 projects; other Free sites remain capped at 10.
create or replace function public.enforce_project_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  site_plan text;
  site_slug text;
begin
  -- Locking the site row makes concurrent inserts queue, so the count below cannot be raced.
  select plan, slug into site_plan, site_slug from tenants where id = new.tenant_id for update;
  if site_plan = 'free' then
    if site_slug = 'shuhab-alshehhi' then
      if (select count(*) from projects where tenant_id = new.tenant_id) >= 100 then
        raise exception 'The Free plan for Shuhab includes up to 100 projects.';
      end if;
    elsif (select count(*) from projects where tenant_id = new.tenant_id) >= 10 then
      raise exception 'The Free plan includes up to 10 projects. Upgrade to add more.';
    end if;
  end if;
  return new;
end $$;
