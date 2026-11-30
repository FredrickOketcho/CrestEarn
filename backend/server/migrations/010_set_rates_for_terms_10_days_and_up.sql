UPDATE projects
SET daily_yield_bps = 2500,
    updated_at = now()
WHERE duration_days >= 10;
