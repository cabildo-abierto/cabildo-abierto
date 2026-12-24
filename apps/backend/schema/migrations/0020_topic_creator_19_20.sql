ALTER TABLE public.topic ADD COLUMN creator_id text REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE RESTRICT;

UPDATE public.topic AS t SET creator_id = initial.author_id
FROM (
    SELECT DISTINCT ON (e.topic_id) e.topic_id, r.author_id
    FROM public.edit AS e JOIN public.record AS r ON r.id = e.id
    WHERE e.title IS NOT NULL
    ORDER BY e.topic_id, r.created_at, r.id
) AS initial
WHERE initial.topic_id = t.id;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM public.topic WHERE creator_id IS NULL) THEN
        RAISE EXCEPTION 'Cannot determine the creator of every topic from its initial title edit';
    END IF;
END $$;

ALTER TABLE public.topic ALTER COLUMN creator_id SET NOT NULL;
CREATE INDEX topic_creator_idx ON public.topic(creator_id);
