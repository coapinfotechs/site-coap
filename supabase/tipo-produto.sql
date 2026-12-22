-- Tipo do produto (Notebook ou Computador) — rode uma vez no Supabase > SQL Editor.
alter table public.notebooks add column if not exists category text not null default 'Notebook';

-- Marca como Computador o que já foi cadastrado com nome de PC/desktop:
update public.notebooks set category = 'Computador'
where name ~* '^[^[:alnum:]]*(pc|computador|desktop|mini ?pc|all.?in.?one)([^[:alnum:]]|$)'
   or name ilike '%optiplex%' or name ilike '%gabinete%';

-- Conferir:
select category, count(*) from public.notebooks group by category;
