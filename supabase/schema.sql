-- Caronas UTFPR — tabelas do app no Supabase Postgres (Atividade 15).
-- Fonte da decisão: docs/architecture.md, Seções 2.1 e 6.1.
-- Rode inteiro no SQL Editor do Supabase (ou pelo MCP do Supabase). É idempotente:
-- pode ser rodado de novo sem duplicar tabelas, políticas nem dados de exemplo.
--
-- Regras, em português (Seção 6.1):
--   neighborhoods / pickup_points: quem entrou no app lê; ninguém cria, muda ou apaga pelo app.
--   ride_offers: quem entrou vê todas as ofertas; cria só em nome próprio;
--                só o motorista dono atualiza (sem trocar o dono) e apaga, e só enquanto
--                o horário da oferta não passou (RN16; o histórico não é alterado nem apagado).
--   Sem login: ninguém lê nada.

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table if not exists public.neighborhoods (
  id   text primary key,
  name text not null
);

create table if not exists public.pickup_points (
  id              text primary key,
  neighborhood_id text not null references public.neighborhoods (id),
  label           text not null,
  sort_order      int  not null,                          -- o "order" do app
  cep             text check (cep is null or cep ~ '^[0-9]{8}$'),
  -- permite a FK composta de ride_offers: o ponto precisa ser do bairro da oferta
  unique (id, neighborhood_id)
);

create table if not exists public.ride_offers (
  id              uuid primary key default gen_random_uuid(),
  -- DONO da linha: a conta do Supabase Auth de quem publicou
  driver_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- e-mail de quem publicou, para a tela mostrar o motorista (o cartão da US02 mostra o e-mail)
  driver_email    text not null default (auth.jwt() ->> 'email'),
  direction       text not null check (direction in ('outbound', 'return')),
  neighborhood_id text not null references public.neighborhoods (id),
  pickup_point_id text not null,
  departure_time  timestamptz not null,
  total_seats     int  not null check (total_seats between 1 and 4),            -- US01 CA3/CA7
  available_seats int  not null,
  status          text not null default 'available'
                  check (status in ('draft', 'available', 'full', 'cancelled', 'completed')),
  notes           text not null default '' check (char_length(notes) <= 200),  -- US01 CA8
  created_at      timestamptz not null default now(),
  check (available_seats between 0 and total_seats),
  -- US01 CA10 no banco: o ponto escolhido pertence ao bairro da oferta
  foreign key (pickup_point_id, neighborhood_id)
    references public.pickup_points (id, neighborhood_id)
);

-- Para bancos criados antes desta coluna existir (o create table acima não altera tabela já criada).
-- Pelo SQL Editor não há usuário logado: auth.jwt() vale null. Por isso a coluna entra sem
-- NOT NULL, as ofertas antigas recebem o e-mail do dono (auth.users) e só então vêm o default e o
-- NOT NULL. Em banco novo ou já migrado, os três comandos não mudam nada.
alter table public.ride_offers
  add column if not exists driver_email text;

update public.ride_offers o
   set driver_email = u.email
  from auth.users u
 where o.driver_id = u.id
   and o.driver_email is null;

alter table public.ride_offers
  alter column driver_email set default (auth.jwt() ->> 'email'),
  alter column driver_email set not null;

create index if not exists ride_offers_busca_idx
  on public.ride_offers (direction, neighborhood_id, departure_time);

-- ---------------------------------------------------------------------------
-- RLS: toda tabela nasce com as regras ligadas
-- ---------------------------------------------------------------------------

alter table public.neighborhoods enable row level security;
alter table public.pickup_points enable row level security;
alter table public.ride_offers   enable row level security;

-- neighborhoods: quem entrou lê. Sem política de insert/update/delete = ninguém altera pelo app.
drop policy if exists "quem entrou vê os bairros" on public.neighborhoods;
create policy "quem entrou vê os bairros"
  on public.neighborhoods for select
  to authenticated
  using (true);

-- pickup_points: quem entrou lê. Ninguém altera pelo app.
drop policy if exists "quem entrou vê os pontos" on public.pickup_points;
create policy "quem entrou vê os pontos"
  on public.pickup_points for select
  to authenticated
  using (true);

-- ride_offers: quem entrou vê todas as ofertas (a busca da US02 precisa).
drop policy if exists "quem entrou vê as ofertas" on public.ride_offers;
create policy "quem entrou vê as ofertas"
  on public.ride_offers for select
  to authenticated
  using (true);

-- ride_offers: cria só em nome próprio (a conta e o e-mail têm de ser os de quem está logado).
drop policy if exists "motorista publica só em nome próprio" on public.ride_offers;
create policy "motorista publica só em nome próprio"
  on public.ride_offers for insert
  to authenticated
  with check (
    driver_id = (select auth.uid())
    and driver_email = (select auth.jwt() ->> 'email')
  );

-- ride_offers: só o dono atualiza, só oferta cujo horário não passou (RN16, US17 CA7), e a linha
-- continua sendo dele depois da mudança. Pedido recusado não dá erro: a REST devolve [].
drop policy if exists "só o motorista atualiza a sua oferta" on public.ride_offers;
create policy "só o motorista atualiza a sua oferta"
  on public.ride_offers for update
  to authenticated
  using (
    driver_id = (select auth.uid())
    and departure_time > now()
  )
  with check (
    driver_id = (select auth.uid())
    and driver_email = (select auth.jwt() ->> 'email')
  );

-- ride_offers: só o dono apaga, e só oferta cujo horário não passou (RN16, US17 CA7).
-- Pedido recusado não dá erro: a REST devolve [].
drop policy if exists "só o motorista apaga a sua oferta" on public.ride_offers;
create policy "só o motorista apaga a sua oferta"
  on public.ride_offers for delete
  to authenticated
  using (
    driver_id = (select auth.uid())
    and departure_time > now()
  );

-- Sem login (papel anon): nenhuma política para anon = nenhuma linha visível.

-- ---------------------------------------------------------------------------
-- GRANTs: o que cada papel pode TENTAR pela API REST. Quem decide QUAIS LINHAS
-- é o RLS acima. Projetos novos do Supabase não expõem automaticamente as tabelas
-- criadas por SQL; sem estes GRANTs, a REST responde 42501 "permission denied"
-- antes mesmo de chegar ao RLS.
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

-- anon só pode consultar; como não há política para anon, o RLS devolve [] (Passo 5).
grant select on public.neighborhoods, public.pickup_points, public.ride_offers to anon;

-- quem entrou: lê bairros e pontos; nas ofertas, as quatro operações (o RLS limita ao dono).
grant select on public.neighborhoods, public.pickup_points to authenticated;
grant select, insert, update, delete on public.ride_offers to authenticated;

-- ---------------------------------------------------------------------------
-- Dados de exemplo (os mesmos do apps/api/db.json)
-- TODO #35: trocar pelos 23 bairros reais com 3 pontos cada (RN02).
-- ---------------------------------------------------------------------------

insert into public.neighborhoods (id, name) values
  ('1', 'Centro'),
  ('2', 'Vila Nova'),
  ('3', 'Jardim América')
on conflict (id) do nothing;

insert into public.pickup_points (id, neighborhood_id, label, sort_order, cep) values
  ('1', '1', 'Praça central',            1, '80010010'),
  ('2', '1', 'Igreja matriz',            2, '80020310'),
  ('3', '1', 'Terminal central',         3, '80060000'),
  ('4', '2', 'Escola estadual',          1, '80410000'),
  ('5', '2', 'Posto de saúde',           2, '80510000'),
  ('6', '2', 'Mercado do bairro',        3, '80730000'),
  ('7', '3', 'Praça do Jardim América',  1, '81020000'),
  ('8', '3', 'Ginásio de esportes',      2, '81050000'),
  ('9', '3', 'Ponto final do ônibus',    3, '81200000')
on conflict (id) do nothing;
