-- Stajyor missiyalari: the "Sun’iy intellekt asoslari" ('sia') and "Kiberxavfsizlik asoslari" ('kiber') stories, 5 missions each, join the stories of 0016–0017.
create or replace function public.submit_mission(p_story text, p_mission int)
returns int
language plpgsql
security definer set search_path = ''
as $$
declare
  awarded int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not public.not_blocked() then raise exception 'blocked'; end if;
  if p_story not in ('baza', 'tarmoq', 'elektronika', 'algebra', 'diskret', 'sia', 'kiber') or p_mission not between 1 and 5 then raise exception 'bad mission'; end if;
  -- the missions are a story: one opens after the other
  if p_mission > 1 and not exists (
    select 1 from public.xp_events where user_id = auth.uid() and kind = 'mission' and ref = p_story || ':' || (p_mission - 1)
  ) then
    raise exception 'previous mission first';
  end if;
  insert into public.xp_events (user_id, kind, ref, points)
  values (auth.uid(), 'mission', p_story || ':' || p_mission, 40)
  on conflict (user_id, kind, ref) do nothing
  returning points into awarded;
  return coalesce(awarded, 0);
end;
$$;

revoke execute on function public.submit_mission(text, int) from public, anon;
grant execute on function public.submit_mission(text, int) to authenticated, service_role;
