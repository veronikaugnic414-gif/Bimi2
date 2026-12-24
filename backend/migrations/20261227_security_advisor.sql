-- Bimi is a server-only household app. Apply after both redesign migrations,
-- after backup and after deploying the authenticated backend from this PR.
-- Check Render SUPABASE_KEY is a server-only secret / legacy service_role key.
-- This migration is restricted to tables used by Bimi and aliases shown in
-- the owner's Supabase Advisor. It does not delete household rows.
BEGIN;

DO $bimi$
DECLARE
    t record;
    p record;
    sequence_record record;
BEGIN
    FOR t IN
        SELECT c.oid, n.nspname AS schema_name, c.relname AS table_name
        FROM pg_catalog.pg_class c
        JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
          AND c.relname = ANY (ARRAY[
            'users', 'budget_settings', 'expenses', 'shopping_list',
            'calendar_events', 'events', 'swap_requests',
            'cleaning_checklist', 'cleaning_checklists', 'weekly_menu',
            'recipes', 'fridge_items', 'duty_tasks', 'duty_logs',
            'bimi_meals', 'bimi_plants', 'bimi_watering', 'bimi_moods', 'bimi_settings'
          ])
    LOOP
        EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', t.schema_name, t.table_name);
        EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE %I.%I FROM PUBLIC, anon, authenticated',
            t.schema_name, t.table_name);
        EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE %I.%I TO service_role',
            t.schema_name, t.table_name);

        -- Bimi uses only its backend, not direct client Supabase Auth access.
        -- Remove policies applying to public client roles, including always-true
        -- policies; policies for unrelated custom roles are preserved.
        FOR p IN
            SELECT pol.polname
            FROM pg_catalog.pg_policy pol
            WHERE pol.polrelid = t.oid
              AND (0::oid = ANY(pol.polroles)
                OR EXISTS (
                  SELECT 1 FROM pg_catalog.pg_roles r
                  WHERE r.oid = ANY(pol.polroles)
                    AND r.rolname IN ('anon', 'authenticated')
                ))
        LOOP
            EXECUTE format('DROP POLICY %I ON %I.%I', p.polname, t.schema_name, t.table_name);
        END LOOP;

        -- Owned identity/serial sequences, only for these Bimi tables.
        FOR sequence_record IN
            SELECT DISTINCT sn.nspname AS schema_name, s.relname AS sequence_name
            FROM pg_catalog.pg_depend d
            JOIN pg_catalog.pg_class s ON s.oid = d.objid AND s.relkind = 'S'
            JOIN pg_catalog.pg_namespace sn ON sn.oid = s.relnamespace
            WHERE d.classid = 'pg_catalog.pg_class'::regclass
              AND d.refclassid = 'pg_catalog.pg_class'::regclass
              AND d.refobjid = t.oid AND d.deptype IN ('a', 'i')
        LOOP
            EXECUTE format('REVOKE ALL PRIVILEGES ON SEQUENCE %I.%I FROM PUBLIC, anon, authenticated',
                sequence_record.schema_name, sequence_record.sequence_name);
            EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %I.%I TO service_role',
                sequence_record.schema_name, sequence_record.sequence_name);
        END LOOP;
    END LOOP;
END;
$bimi$;

-- Do not drop the RLS auto-enable event trigger/function. Prevent direct execution
-- by public API clients; event trigger behavior itself is preserved.
DO $bimi$
BEGIN
    IF to_regprocedure('public.rls_auto_enable()') IS NOT NULL THEN
        REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
    END IF;
    IF to_regprocedure('public.bimi_household_snapshot(date)') IS NOT NULL THEN
        REVOKE EXECUTE ON FUNCTION public.bimi_household_snapshot(date) FROM PUBLIC, anon, authenticated;
        GRANT EXECUTE ON FUNCTION public.bimi_household_snapshot(date) TO service_role;
    END IF;
END;
$bimi$;

COMMIT;

-- Read-only verification. Expected: RLS true, anon/auth read=false,
-- service_role read=true for each existing listed table.
SELECT n.nspname AS schema_name, c.relname AS table_name, c.relrowsecurity AS rls_enabled,
       has_table_privilege('anon', c.oid, 'SELECT') AS anon_read,
       has_table_privilege('authenticated', c.oid, 'SELECT') AS authenticated_read,
       (has_table_privilege('anon', c.oid, 'INSERT,UPDATE,DELETE') OR has_any_column_privilege('anon', c.oid, 'INSERT,UPDATE')) AS anon_write,
       (has_table_privilege('authenticated', c.oid, 'INSERT,UPDATE,DELETE') OR has_any_column_privilege('authenticated', c.oid, 'INSERT,UPDATE')) AS authenticated_write,
       has_table_privilege('service_role', c.oid, 'SELECT') AS backend_read
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind IN ('r','p')
  AND c.relname = ANY (ARRAY[
    'users','budget_settings','expenses','shopping_list','calendar_events','events',
    'swap_requests','cleaning_checklist','cleaning_checklists','weekly_menu','recipes',
    'fridge_items','duty_tasks','duty_logs','bimi_meals','bimi_plants','bimi_watering','bimi_moods','bimi_settings'
  ])
ORDER BY c.relname;
