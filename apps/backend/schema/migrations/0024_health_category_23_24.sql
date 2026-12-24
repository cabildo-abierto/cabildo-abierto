INSERT INTO public.category (id, name, kind, position)
VALUES ('salud', 'Salud', 'area', 24)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.category_level (category_id, level, points, name)
SELECT 'salud', level, points, 'Salud ' || level
FROM (VALUES (1,100),(2,500),(3,2000),(4,50000),(5,1000000)) AS levels(level,points)
ON CONFLICT (category_id, level) DO NOTHING;
