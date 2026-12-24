-- Thuis: eenmalig uitvoeren in Supabase, bij SQL Editor.
-- De app bewaart hier alleen versleutelde regels. De sleutel zit in jullie koppelcode en komt nooit in de database.
create extension if not exists http with schema extensions;

create table if not exists public.thuis_huis (sleutel bytea primary key);
create sequence if not exists public.thuis_teller;
create table if not exists public.thuis_regels (
  id text primary key check (length(id) between 20 and 64),
  data text not null check (length(data) < 60000),
  rev bigint not null
);
create index if not exists thuis_regels_rev on public.thuis_regels (rev);

-- Niemand kan rechtstreeks bij de tabellen, alleen via de functies hieronder.
alter table public.thuis_huis enable row level security;
alter table public.thuis_regels enable row level security;
revoke all on public.thuis_huis, public.thuis_regels from public, anon, authenticated;
revoke all on sequence public.thuis_teller from public, anon, authenticated;

create or replace function public.thuis_mag(t text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if t is null or length(t) < 40 or not exists
    (select 1 from public.thuis_huis where sleutel = pg_catalog.sha256(pg_catalog.convert_to(t, 'UTF8')))
  then raise exception 'onbekende code'; end if;
end $$;

-- Het eerste huishouden dat zich meldt, krijgt de database. Daarna is hij dicht.
create or replace function public.thuis_begin(t text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare s bytea := pg_catalog.sha256(pg_catalog.convert_to(t, 'UTF8'));
begin
  if t is null or length(t) < 40 then raise exception 'onbekende code'; end if;
  perform pg_catalog.pg_advisory_xact_lock(7201);
  if exists (select 1 from public.thuis_huis where sleutel = s) then return true; end if;
  if exists (select 1 from public.thuis_huis) then raise exception 'al in gebruik'; end if;
  insert into public.thuis_huis values (s);
  return true;
end $$;

create or replace function public.thuis_haal(t text, vanaf bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.thuis_mag(t);
  return coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_array(r.id, r.data, r.rev) order by r.rev)
    from (select * from public.thuis_regels where rev > vanaf order by rev limit 1000) r), '[]'::jsonb);
end $$;

-- Het slot zorgt dat nummers in volgorde zichtbaar worden, zodat een telefoon nooit een regel mist.
create or replace function public.thuis_bewaar(t text, regels jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform public.thuis_mag(t);
  if pg_catalog.jsonb_array_length(regels) > 500 then raise exception 'te veel regels'; end if;
  perform pg_catalog.pg_advisory_xact_lock(7201);
  insert into public.thuis_regels (id, data, rev)
    select x->>0, x->>1, pg_catalog.nextval('public.thuis_teller') from pg_catalog.jsonb_array_elements(regels) x
    on conflict (id) do update set data = excluded.data, rev = excluded.rev;
  if (select count(*) from public.thuis_regels) > 50000 then raise exception 'database vol'; end if;
  return true;
end $$;

-- Haalt alleen openbare iCloud-agenda's op. De link wordt niet bewaard.
create or replace function public.thuis_agenda(t text, link text) returns text
language plpgsql security definer set search_path = '' set statement_timeout = '15s' as $$
declare r record;
begin
  perform public.thuis_mag(t);
  if link is null or link !~ '^https://p[0-9]{1,4}-(caldav|calendars)\.icloud\.com/published/2/[A-Za-z0-9_-]+$' then
    raise exception 'geen iCloud-link'; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '12000');
  select status, content into r from extensions.http_get(link);
  if r.status <> 200 then raise exception 'agenda gaf status %', r.status; end if;
  return r.content;
end $$;

revoke execute on function public.thuis_mag(text), public.thuis_begin(text), public.thuis_haal(text, bigint),
  public.thuis_bewaar(text, jsonb), public.thuis_agenda(text, text) from public, anon, authenticated;
grant execute on function public.thuis_begin(text), public.thuis_haal(text, bigint),
  public.thuis_bewaar(text, jsonb), public.thuis_agenda(text, text) to anon;
notify pgrst, 'reload schema';
