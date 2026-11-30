UPDATE projects
SET duration_days = 30,
    updated_at = now()
WHERE id IN ('cotton', 'sesame-seeds');
