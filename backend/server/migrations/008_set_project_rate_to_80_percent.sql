UPDATE projects
SET daily_yield_bps = 8000,
    updated_at = now()
WHERE id IN (
  'cotton',
  'sesame-seeds',
  'matooke',
  'french-green-beans',
  'tobacco-leaves',
  'birds-eye-chili'
);
