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
  code        text default '',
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
alter table public.notebooks add column if not exists code text default '';   -- código do notebook
alter table public.notebooks add column if not exists category text not null default 'Notebook';   -- Notebook ou Computador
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

-- 5) Os 27 notebooks do site antigo (as fotos já vão junto com o site, na pasta img/)
insert into public.notebooks (name, brand, cpu, ram, ssd, screen, gpu, state, price, description, photos, created_at)
select * from (values
  ($q$Notebook Lenovo V14 G3 | Ryzen 5 5625U | 8GB$q$, $q$Lenovo$q$, $q$Ryzen 5 5625U$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14"$q$, $q$Integrada$q$, $q$Ótimo$q$, 2490.00,
   E'Bateria com autonomia média de 3h\nWindows 11 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook1-1.jpg','img/notebook1-2.jpg','img/notebook1-3.jpg'], now() - interval '1 minutes'),
  ($q$Notebook Dell Latitude E5470 | i5$q$, $q$Dell$q$, $q$Intel i5-6200U 6ª geração$q$, $q$8GB$q$, $q$128GB SSD$q$, $q$14"$q$, $q$Integrada$q$, $q$Ótimo$q$, 1640.00,
   E'Bateria com autonomia média de 4h\nWindows 10 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook2-1.jpg','img/notebook2-2.jpg','img/notebook2-3.jpg'], now() - interval '2 minutes'),
  ($q$Notebook Dell Latitude E5470 | i5 6ª Geração$q$, $q$Dell$q$, $q$Intel i5-6200U 6ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14"$q$, $q$Integrada$q$, $q$Ótimo$q$, 1740.00,
   E'Bateria com autonomia média de 4h\nWindows 10 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook3-1.jpg','img/notebook3-2.jpg','img/notebook3-3.jpg'], now() - interval '3 minutes'),
  ($q$Notebook Lenovo ThinkPad E14 | Intel Core i5-10210U | 8GB$q$, $q$Lenovo$q$, $q$Intel Core i5-10210U — 10ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14 FULL HD$q$, $q$Integrada$q$, $q$Ótimo$q$, 2290.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook4-1.jpg','img/notebook4-2.jpg','img/notebook4-3.jpg'], now() - interval '4 minutes'),
  ($q$Notebook Gamer Acer Nitro 5 AN515-43 | Ryzen 5 3550H | 16GB RAM$q$, $q$Acer$q$, $q$AMD Ryzen 5 3550H$q$, $q$6GB$q$, $q$SSD 256GB + HD 500GB$q$, $q$15,6 FULL HD$q$, $q$NVIDIA GTX 1650 4GB$q$, $q$Ótimo$q$, 3390.00,
   E'Bateria com autonomia média de 3h\nWindows 11 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook5-1.jpg','img/notebook5-2.jpg','img/notebook5-3.jpg'], now() - interval '5 minutes'),
  ($q$Notebook HP 240 G6 | i3 6ª Geração | 8GB$q$, $q$HP$q$, $q$Intel Core i3-6006U$q$, $q$8GB$q$, $q$128GB SSD$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1390.00,
   E'Bateria com autonomia média de 3h\nWindows 10 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook6-1.jpg','img/notebook6-2.jpg','img/notebook6-3.jpg'], now() - interval '6 minutes'),
  ($q$Notebook Lenovo ThinkPad E14 | Intel Core i7 10ª Geração | 8GB$q$, $q$Lenovo$q$, $q$Intel Core i7 — 10ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14 FULL HD$q$, $q$Integrada$q$, $q$Ótimo$q$, 2490.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook7-1.jpg','img/notebook7-2.jpg','img/notebook7-3.jpg'], now() - interval '7 minutes'),
  ($q$Notebook Lenovo V14 G2 | Intel Core i5-1135G$q$, $q$Lenovo$q$, $q$Intel Core i5-1135G7 — 11ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 2390.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook8-1.jpg','img/notebook8-2.jpg','img/notebook8-3.jpg'], now() - interval '8 minutes'),
  ($q$Notebook Lenovo ThinkPad T470 | Intel Core i5 7ª Geração$q$, $q$Lenovo$q$, $q$Intel Core i5-7300U$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1740.00,
   E'Bateria com autonomia média de 4h\nWindows 10 pro ativado\nOffice ativado\nAcompanha carregador',
   array['img/notebook9-1.jpg','img/notebook9-2.jpg','img/notebook9-3.jpg'], now() - interval '9 minutes'),
  ($q$Notebook Gamer Avell A60 MUV | Core i7 9ª | 32GB$q$, $q$Avell$q$, $q$Intel Core i7-9750H – 9ª geração$q$, $q$32GB$q$, $q$1TB$q$, $q$15.6” 144hz$q$, $q$NVIDIA GTX 1660 Ti 6GB$q$, $q$Ótimo$q$, 4290.00,
   E'Bateria com 95% de saúde\nWindows 11 pro ativado\nAcompanha carregador',
   array['img/notebook10-1.jpg','img/notebook10-2.jpg','img/notebook10-3.jpg'], now() - interval '10 minutes'),
  ($q$Notebook HP 240 G7 | i3 7ª Geração$q$, $q$HP$q$, $q$Intel Core i3-7020U 2.30GHz$q$, $q$8GB$q$, $q$256GB$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1590.00,
   E'Bateria com autonomia média de 3h\nWindows 10 pro ativado\nAcompanha carregador',
   array['img/notebook11-1.jpg','img/notebook11-2.jpg','img/notebook11-3.jpg'], now() - interval '11 minutes'),
  ($q$Notebook Dell Latitude 5290 | Core i5 7ª Geração | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-7300U – 7ª geração$q$, $q$8GB$q$, $q$256GB$q$, $q$12.5$q$, $q$Integrada$q$, $q$Ótimo$q$, 1740.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado\nAcompanha carregador',
   array['img/notebook12-1.jpg','img/notebook12-2.jpg','img/notebook12-3.jpg'], now() - interval '12 minutes'),
  ($q$Notebook Lenovo G40-80 | Intel Core i3-5005U$q$, $q$Lenovo$q$, $q$Intel Core i3-5005U$q$, $q$8GB$q$, $q$128GB$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1190.00,
   E'Bateria com autonomia média de 2h\nWindows 10 pro ativado\nAcompanha carregador',
   array['img/notebook13-1.jpg','img/notebook13-2.jpg','img/notebook13-3.jpg'], now() - interval '13 minutes'),
  ($q$Notebook Dell Latitude 5490 | Intel Core i5-8250U$q$, $q$Dell$q$, $q$Intel Core i5-8250U 8ª Geração$q$, $q$8GB$q$, $q$256GB$q$, $q$14 FHD$q$, $q$Intel UHD Graphics 620$q$, $q$Ótimo$q$, 1990.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado\nAcompanha carregador',
   array['img/notebook14-1.jpg','img/notebook14-2.jpg','img/notebook14-3.jpg'], now() - interval '14 minutes'),
  ($q$Notebook Dell Latitude 5410 | Intel Core i5-10210U | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-10210U 10ª geração$q$, $q$8GB$q$, $q$256GB$q$, $q$Tela 14 Full HD$q$, $q$Integrada$q$, $q$Ótimo$q$, 2190.00,
   E'Bateria com autonomia média de 3h\nWindows 11 pro ativado\nAcompanha carregador',
   array['img/notebook15-1.jpg','img/notebook15-2.jpg','img/notebook15-3.jpg'], now() - interval '15 minutes'),
  ($q$Notebook Lenovo | Intel Core i5-12500H$q$, $q$Lenovo$q$, $q$Intel Core i5-12500H — 12ª geração$q$, $q$8GB$q$, $q$512GB$q$, $q$Tela 15,6 FULL HD$q$, $q$Integrada$q$, $q$Ótimo$q$, 2990.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado\nAcompanha carregador',
   array['img/notebook16-1.jpg','img/notebook16-2.jpg','img/notebook16-3.jpg'], now() - interval '16 minutes'),
  ($q$Notebook Dell Latitude E5440 | Core i5 4ª Geração$q$, $q$Dell$q$, $q$Intel Core i5-4210U – 4ª geração$q$, $q$8GB$q$, $q$128GB$q$, $q$Tela 14$q$, $q$Integrada$q$, $q$Ótimo$q$, 990.00,
   E'Bateria com autonomia média de 2h\nWindows 10 pro ativado\nAcompanha carregador',
   array['img/notebook17-1.jpg','img/notebook17-2.jpg','img/notebook17-3.jpg'], now() - interval '17 minutes'),
  ($q$Notebook Dell Vostro 3480 | Core i5 8ª Geração | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-8265U 8ª geração$q$, $q$8GB$q$, $q$256GB$q$, $q$Tela 14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1890.00,
   E'Bateria com autonomia média de 3h\nWindows 11 pro ativado\nAcompanha carregador',
   array['img/notebook18-1.jpg','img/notebook18-2.jpg','img/notebook18-3.jpg'], now() - interval '18 minutes'),
  ($q$Notebook Dell Vostro 3520 | Core i5 12ª Geração | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-1235U – 12ª geração$q$, $q$8GB$q$, $q$256GB$q$, $q$15.6 polegadas FHD$q$, $q$Integrada$q$, $q$Ótimo$q$, 2990.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook19-1.jpg','img/notebook19-2.jpg','img/notebook19-3.jpg'], now() - interval '19 minutes'),
  ($q$Notebook Lenovo V15 G3 | Core i5 12ª Geração | 8GB$q$, $q$Lenovo$q$, $q$Intel Core i5-1235U – 12ª geração$q$, $q$8GB$q$, $q$256GB$q$, $q$15.6 polegadas FHD$q$, $q$Integrada$q$, $q$Ótimo$q$, 2890.00,
   E'Bateria com autonomia média de 4h\nWindows 10/11 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook20-1.jpg','img/notebook20-2.jpg','img/notebook20-3.jpg'], now() - interval '20 minutes'),
  ($q$Notebook Dell Latitude E5570 | i5 6ª Geração | 8GB$q$, $q$Dell$q$, $q$Intel i5-6300U$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$12.5” Touchscreen$q$, $q$Integrada$q$, $q$Ótimo$q$, 1790.00,
   E'Bateria com autonomia média de 4h\nWindows 10 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook21-1.jpg','img/notebook21-2.jpg','img/notebook21-3.jpg'], now() - interval '21 minutes'),
  ($q$Notebook Dell Inspiron 14-3467 | Core i5 7ª Geração | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-7200U – 7ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1740.00,
   E'Bateria com autonomia média de 3h\nWindows 10 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook22-1.jpg','img/notebook22-2.jpg','img/notebook22-3.jpg'], now() - interval '22 minutes'),
  ($q$Notebook Dell Vostro 3481 | Core i3 8ª Geração | 8GB$q$, $q$Dell$q$, $q$Intel Core i3-8130U 8ª geração$q$, $q$8GB$q$, $q$128GB SSD$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1590.00,
   E'Bateria com autonomia média de 4h\nWindows 11 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook23-1.jpg','img/notebook23-2.jpg','img/notebook23-3.jpg'], now() - interval '23 minutes'),
  ($q$Notebook Dell Latitude 3420 | Intel Core i5-1135G7 | 16GB$q$, $q$Dell$q$, $q$Intel Core i5-1135G7 — 11ª geração$q$, $q$16GB$q$, $q$256GB SSD$q$, $q$14 Full HD$q$, $q$Gráficos Intel Iris Xe integrados$q$, $q$Ótimo$q$, 2690.00,
   E'Windows 11 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook24-1.jpg','img/notebook24-2.jpg','img/notebook24-3.jpg'], now() - interval '24 minutes'),
  ($q$Notebook Dell Latitude 3420 | Intel Core i5-1135G7 | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-1135G7 — 11ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14 Full HD$q$, $q$Gráficos Intel Iris Xe integrados$q$, $q$Ótimo$q$, 2390.00,
   E'Windows 11 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook25-1.jpg','img/notebook25-2.jpg','img/notebook25-3.jpg'], now() - interval '25 minutes'),
  ($q$Notebook Dell Latitude 3470 | Core i5 6ª Geração | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-6200U 6ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 1640.00,
   E'Bateria com autonomia média 3h\nWindows 10 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook26-1.jpg','img/notebook26-2.jpg','img/notebook26-3.jpg'], now() - interval '26 minutes'),
  ($q$Notebook Dell Vostro 5481 | Core i5 8ª | 8GB$q$, $q$Dell$q$, $q$Intel Core i5-8265U 8ª geração$q$, $q$8GB$q$, $q$256GB SSD$q$, $q$14$q$, $q$Integrada$q$, $q$Ótimo$q$, 2290.00,
   E'Bateria com autonomia média 4h\nWindows 10 pro ativado Pacote office ativado\nAcompanha carregador',
   array['img/notebook27-1.jpg','img/notebook27-2.jpg','img/notebook27-3.jpg'], now() - interval '27 minutes')
) as v(name, brand, cpu, ram, ssd, screen, gpu, state, price, description, photos, created_at)
where not exists (select 1 from public.notebooks);

-- 99) Permissões de acesso pela API (necessário em projetos novos do Supabase)
grant usage on schema public to anon, authenticated;
grant select on public.notebooks, public.site_links to anon, authenticated;
grant insert, update, delete on public.notebooks, public.site_links to authenticated;
