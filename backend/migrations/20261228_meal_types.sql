-- Apply after 20261225_redesign.sql. Existing uncategorized recipes remain
-- editable without inventing a meal type. No records are deleted.
BEGIN;
ALTER TABLE public.recipes ADD COLUMN IF NOT EXISTS meal_type text;
ALTER TABLE public.bimi_meals ADD COLUMN IF NOT EXISTS meal_type text;

-- Recover existing schedule categories where the legacy row still exists.
UPDATE public.bimi_meals AS b SET meal_type = CASE lower(trim(m.meal_type))
    WHEN 'сніданок' THEN 'breakfast' WHEN 'breakfast' THEN 'breakfast'
    WHEN 'обід' THEN 'lunch' WHEN 'lunch' THEN 'lunch'
    WHEN 'вечеря' THEN 'dinner' WHEN 'dinner' THEN 'dinner'
    WHEN 'закуска' THEN 'snack' WHEN 'перекус' THEN 'snack' WHEN 'snack' THEN 'snack'
    ELSE NULL END
FROM public.weekly_menu AS m
WHERE b.legacy_id = m.id AND b.meal_type IS NULL;

-- Infer a recipe's historical category only if all known menu uses agree.
WITH known AS (
  SELECT recipe_id, min(meal_type) AS meal_type
  FROM public.bimi_meals
  WHERE recipe_id IS NOT NULL AND meal_type IS NOT NULL
  GROUP BY recipe_id HAVING count(DISTINCT meal_type) = 1
)
UPDATE public.recipes AS r SET meal_type = known.meal_type
FROM known WHERE r.id = known.recipe_id AND r.meal_type IS NULL;

-- Fill remaining menu categories from their linked recipe, when available.
UPDATE public.bimi_meals AS b SET meal_type = r.meal_type
FROM public.recipes AS r
WHERE b.recipe_id = r.id AND b.meal_type IS NULL AND r.meal_type IS NOT NULL;

-- Nullable intentionally: old recipes without a known category are preserved.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.recipes'::regclass AND conname = 'bimi_recipes_meal_type_check') THEN
    ALTER TABLE public.recipes ADD CONSTRAINT bimi_recipes_meal_type_check
      CHECK (meal_type IN ('breakfast','lunch','dinner','snack'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.bimi_meals'::regclass AND conname = 'bimi_meals_meal_type_check') THEN
    ALTER TABLE public.bimi_meals ADD CONSTRAINT bimi_meals_meal_type_check
      CHECK (meal_type IN ('breakfast','lunch','dinner','snack'));
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
COMMIT;
