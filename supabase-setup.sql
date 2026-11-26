-- Secret Santa · Bruxelles — database setup
-- Paste this whole file into Supabase → SQL Editor → Run (once).
--
-- The website can't read these tables. It can only:
--   • see who has joined (names only, never emails), and
--   • sign someone up.
-- The draw is run by the organiser (via Claude or the SQL Editor) once
-- everyone has joined, and the matches go out as emails from Gmail.

create table if not exists public.participants (
  name       text primary key,
  pos        int  not null,
  email      text,
  wishlist   text not null default '',
  joined_at  timestamptz
);

create table if not exists public.assignments (
  giver      text primary key references public.participants(name),
  receiver   text not null unique references public.participants(name)
);

alter table public.participants enable row level security;
alter table public.assignments  enable row level security;
revoke all on public.participants, public.assignments from anon, authenticated;

insert into public.participants (name, pos) values
  ('Pietro', 1), ('Gaia', 2), ('Luana', 3), ('Luigi', 4), ('Tommaso', 5),
  ('Stefano', 6), ('Sofia', 7), ('Amélie', 8), ('Daniel', 9), ('Simone', 10)
on conflict (name) do nothing;

-- ── Public: who has joined, has the draw happened ────────────────────
create or replace function public.ss_status()
returns json language sql security definer
set search_path = public as $$
  select json_build_object(
    'people', (select json_agg(json_build_object('name', name, 'joined', email is not null) order by pos)
               from participants),
    'drawn',  exists (select 1 from assignments)
  );
$$;

-- ── Public: sign up ──────────────────────────────────────────────────
create or replace function public.ss_join(p_name text, p_email text, p_wishlist text)
returns json language plpgsql security definer
set search_path = public as $$
declare r participants; e text := lower(trim(coalesce(p_email, '')));
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 200 then
    return json_build_object('error', 'bad_email');
  end if;
  select * into r from participants where name = p_name for update;
  if not found then return json_build_object('error', 'unknown_name'); end if;
  if r.email is not null then return json_build_object('error', 'already_joined'); end if;
  update participants
     set email = e, wishlist = left(coalesce(p_wishlist, ''), 1500), joined_at = now()
   where name = p_name;
  return json_build_object('ok', true);
end $$;

-- ── Organiser only: the draw ────────────────────────────────────────────
-- Everyone sits in one random circle and gives to the next person.
-- Re-shuffles until Luigi and Tommaso are not next to each other,
-- so neither of them gives to the other. Runs once; later calls do nothing.
create or replace function public.ss_run_draw()
returns json language plpgsql security definer
set search_path = public as $$
declare
  ring text[]; n int; i int; a text; b text; ok boolean; tries int := 0; missing int;
begin
  lock table assignments in exclusive mode;
  if exists (select 1 from assignments) then return json_build_object('ok', true, 'already', true); end if;
  select count(*) into missing from participants where email is null;
  if missing > 0 then return json_build_object('error', 'not_everyone_joined', 'missing', missing); end if;
  loop
    tries := tries + 1;
    select array_agg(name order by random()) into ring from participants;
    n := array_length(ring, 1);
    ok := true;
    for i in 1..n loop
      a := ring[i]; b := ring[(i % n) + 1];
      if (a = 'Luigi' and b = 'Tommaso') or (a = 'Tommaso' and b = 'Luigi') then
        ok := false; exit;
      end if;
    end loop;
    exit when ok;
    if tries > 1000 then raise exception 'could not find a valid draw'; end if;
  end loop;
  for i in 1..n loop
    insert into assignments (giver, receiver) values (ring[i], ring[(i % n) + 1]);
  end loop;
  return json_build_object('ok', true, 'already', false);
end $$;

-- ── Organiser only: what each email needs ───────────────────────────────
create or replace function public.ss_mail_list()
returns json language sql security definer
set search_path = public as $$
  select coalesce(json_agg(json_build_object(
           'giver', g.name, 'email', g.email,
           'receiver', r.name, 'wishlist', r.wishlist) order by g.pos), '[]'::json)
    from assignments a
    join participants g on g.name = a.giver
    join participants r on r.name = a.receiver;
$$;

-- Permissions: the website (anon) gets only status + join.
revoke execute on function public.ss_run_draw()        from public, anon, authenticated;
revoke execute on function public.ss_mail_list()       from public, anon, authenticated;
grant  execute on function public.ss_run_draw()        to service_role;
grant  execute on function public.ss_mail_list()       to service_role;
grant  execute on function public.ss_status()                  to anon;
grant  execute on function public.ss_join(text, text, text)    to anon;
