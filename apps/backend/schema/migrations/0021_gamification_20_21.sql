CREATE TABLE public.gamification_settings (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    activated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
INSERT INTO public.gamification_settings DEFAULT VALUES;
CREATE TABLE public.category (
    id text PRIMARY KEY,
    name text NOT NULL UNIQUE,
    kind text NOT NULL CHECK (kind IN ('area', 'activity')),
    position integer NOT NULL
);
INSERT INTO public.category (id,name,kind,position) VALUES
('economia','Economía','area',0),
('filosofia','Filosofía','area',1),
('historia','Historia','area',2),
('instituciones','Instituciones','area',3),
('cine','Cine','area',4),
('musica','Música','area',5),
('artes-plasticas','Artes plásticas','area',6),
('teatro','Teatro','area',7),
('literatura','Literatura','area',8),
('deporte','Deporte','area',9),
('ciencia-tecnologia','Ciencia y tecnología','area',10),
('organizacion','Organización','area',11),
('politica-internacional','Política internacional','area',12),
('educacion','Educación','area',13),
('derecho-justicia','Derecho y justicia','area',14),
('territorio-urbanismo','Territorio y urbanismo','area',15),
('ambiente','Ambiente','area',16),
('gastronomia','Gastronomía','area',17),
('ediciones','Ediciones','activity',18),
('comentarios','Comentarios','activity',19),
('replicas','Réplicas','activity',20),
('creacion-temas','Creación de temas','activity',21),
('referencias','Referencias','activity',22);
CREATE TABLE public.category_level (
    category_id text NOT NULL REFERENCES public.category(id) ON DELETE RESTRICT,
    level integer NOT NULL CHECK (level BETWEEN 1 AND 5),
    points integer NOT NULL CHECK (points > 0),
    name text NOT NULL,
    PRIMARY KEY (category_id, level)
);
INSERT INTO public.category_level SELECT category.id, levels.level, levels.points,
    category.name || ' ' || levels.level
FROM public.category CROSS JOIN (VALUES (1,100),(2,500),(3,2000),(4,50000),(5,1000000)) AS levels(level,points);
CREATE TABLE public.topic_category (
    topic_id text NOT NULL REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE CASCADE,
    category_id text NOT NULL REFERENCES public.category(id) ON DELETE RESTRICT,
    PRIMARY KEY (topic_id,category_id)
);
ALTER TABLE public.edit ADD COLUMN category_ids jsonb;
UPDATE public.edit SET category_ids = '[]'::jsonb WHERE title IS NOT NULL;
ALTER TABLE public.edit ADD CONSTRAINT edit_categories_check CHECK (category_ids IS NULL OR (title IS NOT NULL AND jsonb_typeof(category_ids) = 'array'));
ALTER TABLE public."user" ADD COLUMN badge_category_id text REFERENCES public.category(id) ON DELETE RESTRICT;
CREATE TABLE public.gamification_identity (
    kind text NOT NULL CHECK (kind IN ('participant','document','footnote')),
    identity_key text NOT NULL,
    PRIMARY KEY (kind, identity_key)
);
INSERT INTO public.gamification_identity SELECT DISTINCT 'document', topic_id || ':' || block_number
FROM public.block WHERE type_id = 'documento';
INSERT INTO public.gamification_identity
SELECT DISTINCT 'participant', activity.topic_id || ':' || activity.author_id FROM (
    SELECT e.topic_id,r.author_id FROM public.edit e JOIN public.record r ON r.id=e.id
    UNION SELECT c.topic_id,r.author_id FROM public.comment c JOIN public.record r ON r.id=c.id
    UNION SELECT COALESCE(e.topic_id,c.topic_id),r.author_id FROM public.reaction v
        JOIN public.record r ON r.id=v.id LEFT JOIN public.edit e ON e.id=v.subject_id
        LEFT JOIN public.comment c ON c.id=v.subject_id
) activity WHERE activity.topic_id IS NOT NULL;
DO $$
DECLARE entry record; data jsonb; cell jsonb; note jsonb; documents jsonb[];
BEGIN
    FOR entry IN SELECT v.content FROM public.block_version v JOIN public.block b USING (topic_id,block_number)
        WHERE b.type_id IN ('parrafo','tabla')
    LOOP
        BEGIN data := entry.content::jsonb; EXCEPTION WHEN invalid_text_representation THEN CONTINUE; END;
        documents := ARRAY[data];
        IF data->>'mode' = 'static' THEN
            documents := ARRAY[]::jsonb[];
            FOR cell IN SELECT jsonb_path_query(data,'$.headers[*]') UNION ALL SELECT jsonb_path_query(data,'$.rows[*][*]')
            LOOP
                BEGIN documents := array_append(documents,(cell #>> '{}')::jsonb);
                EXCEPTION WHEN invalid_text_representation THEN NULL; END;
            END LOOP;
        END IF;
        FOREACH data IN ARRAY documents LOOP
            FOR note IN SELECT jsonb_path_query(data,'$.** ? (@.type == "footnote").attrs.id') LOOP
                INSERT INTO public.gamification_identity VALUES ('footnote',note #>> '{}') ON CONFLICT DO NOTHING;
            END LOOP;
        END LOOP;
    END LOOP;
END $$;
CREATE TABLE public.gamification_event (
    id text PRIMARY KEY,
    actor_id text NOT NULL,
    topic_id text NOT NULL,
    kind text NOT NULL,
    occurred_at timestamptz NOT NULL,
    recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    rule_version integer NOT NULL DEFAULT 1,
    snapshot jsonb NOT NULL
);
CREATE TABLE public.gamification_award (
    event_id text NOT NULL REFERENCES public.gamification_event(id) ON DELETE RESTRICT,
    user_id text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
    category_id text NOT NULL REFERENCES public.category(id) ON DELETE RESTRICT,
    rule text NOT NULL,
    points integer NOT NULL CHECK (points > 0),
    PRIMARY KEY (event_id,user_id,category_id,rule)
);
CREATE INDEX gamification_award_user_idx ON public.gamification_award(user_id,category_id);
CREATE INDEX gamification_event_topic_idx ON public.gamification_event(topic_id,occurred_at);
CREATE TABLE public.user_category_points (
    user_id text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
    category_id text NOT NULL REFERENCES public.category(id) ON DELETE RESTRICT,
    points bigint NOT NULL CHECK (points >= 0),
    PRIMARY KEY (user_id,category_id)
);
CREATE FUNCTION public.protect_gamification_audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Gamification audit records are immutable'; END $$;
CREATE TRIGGER immutable_gamification_events BEFORE UPDATE OR DELETE ON public.gamification_event
    FOR EACH ROW EXECUTE FUNCTION public.protect_gamification_audit();
CREATE TRIGGER immutable_gamification_awards BEFORE UPDATE OR DELETE ON public.gamification_award
    FOR EACH ROW EXECUTE FUNCTION public.protect_gamification_audit();
CREATE TRIGGER immutable_gamification_identities BEFORE UPDATE OR DELETE ON public.gamification_identity
    FOR EACH ROW EXECUTE FUNCTION public.protect_gamification_audit();
