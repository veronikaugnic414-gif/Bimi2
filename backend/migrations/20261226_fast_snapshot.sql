-- Apply after 20261225_redesign.sql. One database round trip, one MVCC snapshot.
BEGIN;
CREATE OR REPLACE FUNCTION public.bimi_household_snapshot(p_day date)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
SELECT pg_catalog.jsonb_build_object(
  'calendar', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.calendar_events t), '[]'::jsonb),
  'finance', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.expenses t), '[]'::jsonb),
  'shopping', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.shopping_list t), '[]'::jsonb),
  'fridge', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.fridge_items t), '[]'::jsonb),
  'menu', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.bimi_meals t), '[]'::jsonb),
  'recipes', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.recipes t), '[]'::jsonb),
  'points', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.duty_tasks t), '[]'::jsonb),
  'logs', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.duty_logs t), '[]'::jsonb),
  'chores', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.cleaning_checklist t), '[]'::jsonb),
  'settings', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.bimi_settings t), '[]'::jsonb),
  'plants', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.id) FROM public.bimi_plants t), '[]'::jsonb),
  'watering', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.day) FROM public.bimi_watering t), '[]'::jsonb),
  'moods', coalesce((SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.user_id) FROM public.bimi_moods t WHERE t.day = p_day), '[]'::jsonb)
);
$$;
REVOKE ALL ON FUNCTION public.bimi_household_snapshot(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bimi_household_snapshot(date) TO service_role;
CREATE INDEX IF NOT EXISTS bimi_moods_day_idx ON public.bimi_moods(day);
COMMIT;
