-- Ateliê: banco no Supabase.
-- Cole tudo no Supabase → SQL Editor → Run. Pode rodar mais de uma vez sem problema.

-- 1) Tabela única: cada linha é um cliente, pedido, molde ou vídeo (campo "tipo").
create table if not exists public.registros (
  user_id       uuid    not null default auth.uid() references auth.users(id) on delete cascade,
  id            text    not null,
  tipo          text    not null check (tipo in ('clientes','pedidos','moldes','videos')),
  dados         jsonb   not null default '{}'::jsonb,
  atualizado_em bigint  not null,
  apagado       boolean not null default false,
  -- hora do servidor em que a linha chegou (os aparelhos baixam só o que é novo)
  sincronizado_em timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists registros_user_sinc on public.registros (user_id, sincronizado_em);

create or replace function public.registros_marcar_sinc() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.sincronizado_em := clock_timestamp();
  return new;
end $$;
drop trigger if exists registros_sinc on public.registros;
create trigger registros_sinc before insert or update on public.registros
  for each row execute function public.registros_marcar_sinc();

-- 2) Segurança: cada pessoa só vê e mexe nos próprios dados.
grant select, insert, update on public.registros to authenticated;
alter table public.registros enable row level security;
drop policy if exists "ver os meus"      on public.registros;
drop policy if exists "criar os meus"    on public.registros;
drop policy if exists "alterar os meus"  on public.registros;
create policy "ver os meus"     on public.registros for select to authenticated using (user_id = (select auth.uid()));
create policy "criar os meus"   on public.registros for insert to authenticated with check (user_id = (select auth.uid()));
create policy "alterar os meus" on public.registros for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 3) Fotos: pasta privada "fotos", uma subpasta por usuária.
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', false) on conflict (id) do nothing;
drop policy if exists "fotos: ver as minhas"   on storage.objects;
drop policy if exists "fotos: enviar as minhas" on storage.objects;
drop policy if exists "fotos: trocar as minhas" on storage.objects;
create policy "fotos: ver as minhas" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: enviar as minhas" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: trocar as minhas" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
