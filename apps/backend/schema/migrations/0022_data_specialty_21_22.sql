INSERT INTO public.category (id, name, kind, position)
VALUES ('datos', 'Datos', 'activity', 23);

INSERT INTO public.category_level (category_id, level, points, name)
SELECT 'datos', level, points, 'Datos ' || level
FROM (VALUES (1,100),(2,500),(3,2000),(4,50000),(5,1000000)) AS levels(level,points);
