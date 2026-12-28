-- Read-only public catalogue (A8). Run after schema.sql. Safe to run again.
-- A request must pass all three layers: the table is exposed by the Data API, the role holds the
-- privilege (GRANT), and a row level security policy allows the row.

-- Start from nothing, then allow reading only.
revoke all privileges on table public.category, public.products from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on table public.category, public.products to anon, authenticated;

alter table public.category enable row level security;
alter table public.products enable row level security;

drop policy if exists "Anyone can read categories" on public.category;
create policy "Anyone can read categories"
  on public.category for select to anon, authenticated
  using (true);

drop policy if exists "Anyone can read available products" on public.products;
create policy "Anyone can read available products"
  on public.products for select to anon, authenticated
  using (is_available);

-- Verify: RLS on, one SELECT policy per table, reads allowed and writes refused for both roles.
select tablename, rowsecurity
from pg_tables
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename;

select tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename;

select r.role_name, t.table_name,
  has_table_privilege(r.role_name, t.table_name, 'SELECT') as can_read,
  has_table_privilege(r.role_name, t.table_name, 'INSERT') as can_insert,
  has_table_privilege(r.role_name, t.table_name, 'UPDATE') as can_update,
  has_table_privilege(r.role_name, t.table_name, 'DELETE') as can_delete
from (values ('anon'), ('authenticated')) as r (role_name)
cross join (values ('public.category'), ('public.products')) as t (table_name)
order by 1, 2;
