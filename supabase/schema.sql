-- COAP Infotech – estrutura do banco de dados (Supabase)
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- ANTES de rodar: troque o e-mail na linha "insert into public.admins" pelo e-mail
-- que você vai usar para entrar no painel administrativo.

-- 1) Quem pode administrar
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;   -- sem políticas: ninguém lê pelo site

insert into public.admins (email) values ('coapinfotech@gmail.com') on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2) Notebooks
create table if not exists public.notebooks (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null,
  brand       text default '',
  cpu         text not null,
  ram         text not null,
  ssd         text not null,
  screen      text default '',
  gpu         text default '',
  state       text not null default 'Ótimo',
  price       numeric(10,2) not null,
  notes       text default '',
  description text default '',
  photos      text[] not null default '{}',
  sold        boolean not null default false
);
alter table public.notebooks enable row level security;

drop policy if exists "todos veem notebooks" on public.notebooks;
create policy "todos veem notebooks" on public.notebooks for select to anon, authenticated using (true);
drop policy if exists "admin cadastra notebooks" on public.notebooks;
create policy "admin cadastra notebooks" on public.notebooks for insert to authenticated with check (public.is_admin());
drop policy if exists "admin altera notebooks" on public.notebooks;
create policy "admin altera notebooks" on public.notebooks for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin apaga notebooks" on public.notebooks;
create policy "admin apaga notebooks" on public.notebooks for delete to authenticated using (public.is_admin());

-- 3) Links da loja (Google, Shopee, KaBuM!, etc.)
create table if not exists public.site_links (
  key text primary key,
  url text not null default ''
);
alter table public.site_links enable row level security;

drop policy if exists "todos veem links" on public.site_links;
create policy "todos veem links" on public.site_links for select to anon, authenticated using (true);
drop policy if exists "admin cadastra links" on public.site_links;
create policy "admin cadastra links" on public.site_links for insert to authenticated with check (public.is_admin());
drop policy if exists "admin altera links" on public.site_links;
create policy "admin altera links" on public.site_links for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin apaga links" on public.site_links;
create policy "admin apaga links" on public.site_links for delete to authenticated using (public.is_admin());

insert into public.site_links (key, url) values
  ('google', 'https://share.google/xUEAI6A4QRfrZ6mqN'),
  ('shopee', 'https://br.shp.ee/sNSRxWXm'),
  ('kabum',  ''),
  ('fb',     'https://www.facebook.com/marketplace/profile/61556148712113/'),
  ('ml',     ''),
  ('olx',    '')
on conflict (key) do nothing;

-- 4) Fotos (bucket público para leitura; só o admin envia/apaga)
insert into storage.buckets (id, name, public) values ('notebooks', 'notebooks', true)
on conflict (id) do nothing;

drop policy if exists "fotos publicas" on storage.objects;
create policy "fotos publicas" on storage.objects for select to anon, authenticated using (bucket_id = 'notebooks');
drop policy if exists "admin envia fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects for insert to authenticated with check (bucket_id = 'notebooks' and public.is_admin());
drop policy if exists "admin altera fotos" on storage.objects;
create policy "admin altera fotos" on storage.objects for update to authenticated using (bucket_id = 'notebooks' and public.is_admin());
drop policy if exists "admin apaga fotos" on storage.objects;
create policy "admin apaga fotos" on storage.objects for delete to authenticated using (bucket_id = 'notebooks' and public.is_admin());

-- 5) Os 3 notebooks atuais (as fotos já vão junto com o site, na pasta img/)
insert into public.notebooks (name, brand, cpu, ram, ssd, screen, gpu, state, price, description, photos, created_at)
select * from (values
  ('Notebook Lenovo V14 G3 | Ryzen 5 5625U | 8GB', 'Lenovo', 'Ryzen 5 5625U', '8GB', '256GB SSD', '14"', 'Integrada', 'Ótimo', 2490.00,
   E'Bateria com autonomia média de 3h\nWindows 11 Pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook1-1.jpg','img/notebook1-2.jpg','img/notebook1-3.jpg'], now() - interval '3 minutes'),
  ('Notebook Dell Latitude E5470 | i5', 'Dell', 'Intel i5-6200U 6ª geração', '8GB', '128GB SSD', '14"', 'Integrada', 'Ótimo', 1640.00,
   E'Bateria com autonomia média de 4h\nWindows 10 Pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook2-1.jpg','img/notebook2-2.jpg','img/notebook2-3.jpg'], now() - interval '2 minutes'),
  ('Notebook Dell Latitude E5470 | i5 6ª Geração', 'Dell', 'Intel i5-6200U 6ª geração', '8GB', '256GB SSD', '14"', 'Integrada', 'Ótimo', 1740.00,
   E'Bateria com autonomia média de 4h\nWindows 10 Pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook3-1.jpg','img/notebook3-2.jpg','img/notebook3-3.jpg'], now() - interval '1 minute')
) as v(name, brand, cpu, ram, ssd, screen, gpu, state, price, description, photos, created_at)
where not exists (select 1 from public.notebooks);
