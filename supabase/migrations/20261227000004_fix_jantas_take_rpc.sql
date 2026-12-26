-- Gate 4 Fix Migration: Correct rt.slug -> rt.tag_slug in public.get_song_jantas_take
-- Reason: public.rating_tags column is `tag_slug`, not `slug`.

create or replace function public.get_song_jantas_take(_song_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_verdicts jsonb;
  v_tags jsonb;
begin
  -- Return empty counts for non-published songs when caller is not an admin.
  if not exists (
    select 1 from public.songs s
    where s.id = _song_id
      and (
        s.status = 'published'
        or (
          auth.uid() is not null
          and (
            public.has_role(auth.uid(), 'admin')
            or public.has_role(auth.uid(), 'super_admin')
          )
        )
      )
  ) then
    return jsonb_build_object('verdicts', '[]'::jsonb, 'tags', '[]'::jsonb);
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('verdict', verdict, 'count', cnt)
      order by cnt desc, verdict asc
    ),
    '[]'::jsonb
  )
  into v_verdicts
  from (
    select r.verdict::text as verdict, count(*)::integer as cnt
    from public.ratings r
    where r.song_id = _song_id and r.verdict is not null
    group by r.verdict
  ) v;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('slug', slug, 'label', label, 'category', category, 'count', cnt)
      order by cnt desc, sort_order asc
    ),
    '[]'::jsonb
  )
  into v_tags
  from (
    select rt.tag_slug as slug, t.label, t.category, t.sort_order, count(*)::integer as cnt
    from public.rating_tags rt
    join public.ratings r on r.id = rt.rating_id
    join public.reaction_tags t on t.slug = rt.tag_slug
    where r.song_id = _song_id
    group by rt.tag_slug, t.label, t.category, t.sort_order
    order by cnt desc, t.sort_order asc
    limit 10
  ) tg;

  return jsonb_build_object('verdicts', v_verdicts, 'tags', v_tags);
end;
$$;

revoke all on function public.get_song_jantas_take(uuid) from public;
grant execute on function public.get_song_jantas_take(uuid) to anon, authenticated;
