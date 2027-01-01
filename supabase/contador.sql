-- COAP Infotech – contador de visitas do site (sem cookies e sem dados pessoais)
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- Pode rodar mais de uma vez: não apaga nada do que já foi contado.
-- Guarda só totais por dia. Não grava IP, aparelho nem nada que identifique a pessoa.

create table if not exists public.site_stats (
  day  date not null,
  kind text not null,               -- visita | pagina | detalhe | whatsapp
  ref  text not null default '',    -- origem da visita ou código do produto
  n    integer not null default 0,
  primary key (day, kind, ref)
);
alter table public.site_stats enable row level security;

-- só o administrador lê; ninguém grava direto na tabela
drop policy if exists "admin ve estatisticas" on public.site_stats;
create policy "admin ve estatisticas" on public.site_stats
  for select to authenticated using (public.is_admin());
revoke all on public.site_stats from anon, authenticated;
grant select on public.site_stats to authenticated;

-- única porta de entrada: soma 1 no total do dia
create or replace function public.contar(p_kind text, p_ref text default '')
returns void language plpgsql security definer set search_path = public as $$
declare
  v_ref text := left(coalesce(p_ref, ''), 20);
begin
  if p_kind is null or p_kind not in ('visita', 'pagina', 'detalhe', 'whatsapp') then return; end if;
  if p_kind = 'visita' then
    if v_ref not in ('Direto', 'Google', 'Instagram', 'Facebook', 'WhatsApp', 'Marketplaces') then v_ref := 'Outros'; end if;
  elsif p_kind = 'pagina' then
    v_ref := '';
  elsif v_ref <> '' and not exists (select 1 from public.notebooks where code = v_ref) then
    v_ref := '';                    -- código que não existe no catálogo
  end if;
  insert into public.site_stats as s (day, kind, ref, n)
  values ((now() at time zone 'America/Sao_Paulo')::date, p_kind, v_ref, 1)
  on conflict (day, kind, ref) do update set n = s.n + 1 where s.n < 100000;
end $$;
revoke all on function public.contar(text, text) from public;
grant execute on function public.contar(text, text) to anon, authenticated;
