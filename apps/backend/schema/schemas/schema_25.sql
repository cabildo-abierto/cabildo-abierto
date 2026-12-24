-- Schema 17: PostgreSQL 18. Includes lookup data, no application records.

CREATE SCHEMA IF NOT EXISTS public;

CREATE TABLE public.block (
    topic_id text NOT NULL,
    block_number text NOT NULL,
    type_id text CONSTRAINT block_type_id_not_null1 NOT NULL
);

CREATE TABLE public.block_type (
    id text NOT NULL,
    name text NOT NULL
);

CREATE TABLE public.block_version (
    id text CONSTRAINT "Block_id_not_null" NOT NULL,
    topic_id text CONSTRAINT "Block_topic_id_not_null" NOT NULL,
    block_number text CONSTRAINT "Block_block_number_not_null" NOT NULL,
    content text NOT NULL,
    "order" text NOT NULL,
    edit_id text NOT NULL,
    deleted boolean DEFAULT false NOT NULL,
    CONSTRAINT block_version_order_format_check CHECK ((("order" ~ '^[a-z]+$'::text) AND ("right"("order", 1) <> 'a'::text)))
);

CREATE TABLE public.comment (
    id text CONSTRAINT "Comment_id_not_null" NOT NULL,
    topic_id text CONSTRAINT "Comment_topic_id_not_null" NOT NULL,
    comment_number text CONSTRAINT "Comment_comment_number_not_null" NOT NULL,
    reply_to_id text CONSTRAINT "Comment_reply_to_id_not_null" NOT NULL,
    content text CONSTRAINT "Comment_content_not_null" NOT NULL,
    root_id text NOT NULL,
    block_number text,
    edit_id text,
    document_block_id text
);

CREATE TABLE public.document (
    id text NOT NULL,
    file_id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL
);

CREATE TABLE public.document_block (
    id text NOT NULL,
    file_id text NOT NULL,
    "position" integer NOT NULL,
    type_id text NOT NULL,
    content text NOT NULL
);

CREATE TABLE public.edit (
    id text CONSTRAINT block_reorder_id_not_null NOT NULL,
    topic_id text CONSTRAINT block_reorder_topic_id_not_null NOT NULL,
    message text,
    title text
);

CREATE TABLE public.file (
    id text NOT NULL,
    author_id text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    name text NOT NULL,
    bucket text NOT NULL,
    key text NOT NULL,
    mime text NOT NULL,
    size integer NOT NULL,
    sha256 text NOT NULL,
    format text,
    preview_file_id text,
    preview_status text DEFAULT 'ready'::text NOT NULL,
    preview_error text
);

CREATE TABLE public.reaction (
    id text CONSTRAINT "Reaction_id_not_null" NOT NULL,
    type text CONSTRAINT "Reaction_type_not_null" NOT NULL,
    subject_id text CONSTRAINT "Reaction_subjectId_not_null" NOT NULL,
    reason_id text
);

CREATE TABLE public.record (
    id text CONSTRAINT "Record_id_not_null" NOT NULL,
    type_id text CONSTRAINT "Record_type_not_null" NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP CONSTRAINT "Record_created_at_not_null" NOT NULL,
    author_id text CONSTRAINT "Record_author_id_not_null" NOT NULL,
    deleted boolean DEFAULT false NOT NULL
);

CREATE TABLE public.record_type (
    id text NOT NULL,
    name text NOT NULL
);

CREATE TABLE public.session (
    token_hash text CONSTRAINT "Session_token_hash_not_null" NOT NULL,
    user_id text CONSTRAINT "Session_user_id_not_null" NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP CONSTRAINT "Session_created_at_not_null" NOT NULL,
    expires_at timestamp with time zone CONSTRAINT "Session_expires_at_not_null" NOT NULL
);

CREATE TABLE public.topic (
    id text CONSTRAINT "Topic_id_not_null" NOT NULL,
    title text CONSTRAINT "Topic_title_not_null" NOT NULL,
    slug text NOT NULL
);

CREATE TABLE public.topic_connection (
    connection_id text NOT NULL,
    topic_id text NOT NULL,
    viewer_id text NOT NULL,
    mode text NOT NULL,
    expires_at timestamp with time zone NOT NULL
);

CREATE TABLE public.topic_redirect (
    slug text NOT NULL,
    topic_id text NOT NULL,
    edit_id text NOT NULL
);

CREATE TABLE public."user" (
    id text CONSTRAINT "User_id_not_null" NOT NULL,
    username text CONSTRAINT "User_username_not_null" NOT NULL,
    email text CONSTRAINT "User_email_not_null" NOT NULL,
    password_hash text CONSTRAINT "User_password_hash_not_null" NOT NULL
);

ALTER TABLE ONLY public.block
    ADD CONSTRAINT block_pkey PRIMARY KEY (topic_id, block_number);

ALTER TABLE ONLY public.block_type
    ADD CONSTRAINT block_type_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.block_version
    ADD CONSTRAINT block_version_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.document_block
    ADD CONSTRAINT document_block_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.document
    ADD CONSTRAINT document_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.edit
    ADD CONSTRAINT edit_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.file
    ADD CONSTRAINT file_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.reaction
    ADD CONSTRAINT reaction_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.record
    ADD CONSTRAINT record_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.record_type
    ADD CONSTRAINT record_type_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (token_hash);

ALTER TABLE ONLY public.topic_connection
    ADD CONSTRAINT topic_connection_pkey PRIMARY KEY (connection_id);

ALTER TABLE ONLY public.topic
    ADD CONSTRAINT topic_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.topic_redirect
    ADD CONSTRAINT topic_redirect_pkey PRIMARY KEY (slug);

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT user_pkey PRIMARY KEY (id);

CREATE UNIQUE INDEX block_version_edit_id_block_number_key ON public.block_version USING btree (edit_id, block_number);

CREATE INDEX block_version_topic_id_block_number_idx ON public.block_version USING btree (topic_id, block_number);

CREATE INDEX comment_document_block_id_idx ON public.comment USING btree (document_block_id);

CREATE INDEX comment_edit_id_topic_id_idx ON public.comment USING btree (edit_id, topic_id);

CREATE INDEX comment_reply_to_id_idx ON public.comment USING btree (reply_to_id);

CREATE UNIQUE INDEX comment_topic_id_comment_number_key ON public.comment USING btree (topic_id, comment_number);

CREATE UNIQUE INDEX document_block_file_id_position_key ON public.document_block USING btree (file_id, "position");

CREATE INDEX document_file_id_idx ON public.document USING btree (file_id);

CREATE UNIQUE INDEX edit_id_topic_id_key ON public.edit USING btree (id, topic_id);

CREATE INDEX edit_topic_id_idx ON public.edit USING btree (topic_id);

CREATE UNIQUE INDEX file_key_key ON public.file USING btree (key);

CREATE INDEX session_expires_at_idx ON public.session USING btree (expires_at);

CREATE INDEX session_user_id_idx ON public.session USING btree (user_id);

CREATE INDEX topic_connection_topic_id_expires_at_idx ON public.topic_connection USING btree (topic_id, expires_at);

CREATE INDEX topic_connection_topic_id_mode_expires_at_idx ON public.topic_connection USING btree (topic_id, mode, expires_at);

CREATE INDEX topic_connection_viewer_id_idx ON public.topic_connection USING btree (viewer_id);

CREATE INDEX topic_redirect_edit_id_topic_id_idx ON public.topic_redirect USING btree (edit_id, topic_id);

CREATE INDEX topic_redirect_topic_id_idx ON public.topic_redirect USING btree (topic_id);

CREATE UNIQUE INDEX topic_slug_key ON public.topic USING btree (slug);

CREATE UNIQUE INDEX topic_title_key ON public.topic USING btree (title);

CREATE UNIQUE INDEX user_email_key ON public."user" USING btree (email);

CREATE UNIQUE INDEX user_username_key ON public."user" USING btree (username);

ALTER TABLE ONLY public.block
    ADD CONSTRAINT block_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.block
    ADD CONSTRAINT block_type_id_fkey FOREIGN KEY (type_id) REFERENCES public.block_type(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.block_version
    ADD CONSTRAINT block_version_edit_id_topic_id_fkey FOREIGN KEY (edit_id, topic_id) REFERENCES public.edit(id, topic_id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.block_version
    ADD CONSTRAINT block_version_topic_id_block_number_fkey FOREIGN KEY (topic_id, block_number) REFERENCES public.block(topic_id, block_number) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_block_number_topic_id_fkey FOREIGN KEY (block_number, topic_id) REFERENCES public.block(block_number, topic_id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_document_block_id_fkey FOREIGN KEY (document_block_id) REFERENCES public.document_block(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_edit_id_topic_id_fkey FOREIGN KEY (edit_id, topic_id) REFERENCES public.edit(id, topic_id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_id_fkey FOREIGN KEY (id) REFERENCES public.record(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_reply_to_id_fkey FOREIGN KEY (reply_to_id) REFERENCES public.record(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_root_id_fkey FOREIGN KEY (root_id) REFERENCES public.record(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.document_block
    ADD CONSTRAINT document_block_file_id_fkey FOREIGN KEY (file_id) REFERENCES public.file(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.document
    ADD CONSTRAINT document_file_id_fkey FOREIGN KEY (file_id) REFERENCES public.file(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.document
    ADD CONSTRAINT document_id_fkey FOREIGN KEY (id) REFERENCES public.block_version(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.edit
    ADD CONSTRAINT edit_id_fkey FOREIGN KEY (id) REFERENCES public.record(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.edit
    ADD CONSTRAINT edit_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.file
    ADD CONSTRAINT file_author_id_fkey FOREIGN KEY (author_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.file
    ADD CONSTRAINT file_preview_file_id_fkey FOREIGN KEY (preview_file_id) REFERENCES public.file(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reaction
    ADD CONSTRAINT reaction_id_fkey FOREIGN KEY (id) REFERENCES public.record(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.reaction
    ADD CONSTRAINT reaction_reason_id_fkey FOREIGN KEY (reason_id) REFERENCES public.comment(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY public.reaction
    ADD CONSTRAINT reaction_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.record(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.record
    ADD CONSTRAINT record_author_id_fkey FOREIGN KEY (author_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.record
    ADD CONSTRAINT record_type_id_fkey FOREIGN KEY (type_id) REFERENCES public.record_type(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.topic_connection
    ADD CONSTRAINT topic_connection_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.topic_redirect
    ADD CONSTRAINT topic_redirect_edit_id_topic_id_fkey FOREIGN KEY (edit_id, topic_id) REFERENCES public.edit(id, topic_id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.topic_redirect
    ADD CONSTRAINT topic_redirect_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE RESTRICT;

CREATE TABLE public.migration (
    migration_id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    run_date timestamp NOT NULL,
    file_name varchar(255) NOT NULL UNIQUE
);

INSERT INTO public.record_type (id, name) VALUES
    ('comment', 'Comentario'),
    ('edit', 'Edición'),
    ('reaction', 'Reacción');

INSERT INTO public.block_type (id, name) VALUES
    ('documento', 'Documento'),
    ('h1', 'Título de sección'),
    ('h2', 'Título de subsección'),
    ('parrafo', 'Párrafo');
CREATE TABLE public.dataset (
    id text NOT NULL PRIMARY KEY REFERENCES public.block_version(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    title text NOT NULL,
    description text NOT NULL,
    file_id text REFERENCES public.file(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    source_url text,
    columns jsonb NOT NULL CHECK (jsonb_typeof(columns) = 'array' AND jsonb_array_length(columns) > 0),
    csv_options jsonb NOT NULL CHECK (jsonb_typeof(csv_options) = 'object'),
    CONSTRAINT dataset_source_check CHECK ((file_id IS NOT NULL) <> (source_url IS NOT NULL))
);
CREATE INDEX dataset_file_id_idx ON public.dataset(file_id);
INSERT INTO public.block_type(id, name) VALUES ('dataset', 'Conjunto de datos');

CREATE TABLE public.visualization (
    id text NOT NULL PRIMARY KEY REFERENCES public.block_version(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    query text NOT NULL CHECK (btrim(query) <> ''),
    query_language_version integer NOT NULL CHECK (query_language_version = 1),
    spec jsonb NOT NULL CHECK (jsonb_typeof(spec) = 'object')
);

CREATE TABLE public.visualization_dataset (
    visualization_id text NOT NULL REFERENCES public.visualization(id) ON UPDATE CASCADE ON DELETE CASCADE,
    dataset_topic_id text NOT NULL,
    dataset_block_number text NOT NULL,
    PRIMARY KEY (visualization_id, dataset_topic_id, dataset_block_number),
    FOREIGN KEY (dataset_topic_id, dataset_block_number) REFERENCES public.block(topic_id, block_number) ON UPDATE CASCADE ON DELETE RESTRICT
);
CREATE INDEX visualization_dataset_dataset_idx ON public.visualization_dataset(dataset_topic_id, dataset_block_number);

INSERT INTO public.block_type(id, name) VALUES ('visualizacion', 'Visualización');

CREATE TABLE public.image_asset (
    file_id text PRIMARY KEY REFERENCES public.file(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    width integer NOT NULL CHECK (width > 0),
    height integer NOT NULL CHECK (height > 0)
);
CREATE TABLE public.image (
    id text PRIMARY KEY REFERENCES public.block_version(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    file_id text NOT NULL REFERENCES public.image_asset(file_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    width_percent double precision NOT NULL CHECK (width_percent >= 10 AND width_percent <= 100),
    alignment text NOT NULL CHECK (alignment IN ('left','center','right')),
    flow text NOT NULL CHECK (flow IN ('separate','wrap')),
    alt text NOT NULL CHECK (length(alt) <= 1000),
    caption text NOT NULL CHECK (length(caption) <= 5000),
    CHECK (flow <> 'wrap' OR alignment <> 'center')
);
CREATE INDEX image_file_id_idx ON public.image(file_id);
INSERT INTO public.block_type(id, name) VALUES ('imagen', 'Imagen');

CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE TEXT SEARCH CONFIGURATION public.search_simple (COPY = pg_catalog.simple);
ALTER TEXT SEARCH CONFIGURATION public.search_simple ALTER MAPPING FOR hword, hword_part, word WITH public.unaccent, pg_catalog.simple;
CREATE TEXT SEARCH CONFIGURATION public.search_spanish (COPY = pg_catalog.spanish);
ALTER TEXT SEARCH CONFIGURATION public.search_spanish ALTER MAPPING FOR hword, hword_part, word WITH public.unaccent, pg_catalog.spanish_stem;
CREATE TEXT SEARCH DICTIONARY public.search_spanish_all_stem (
    TEMPLATE = pg_catalog.snowball,
    Language = spanish
);
CREATE TEXT SEARCH CONFIGURATION public.search_spanish_all (COPY = public.search_spanish);
ALTER TEXT SEARCH CONFIGURATION public.search_spanish_all
    ALTER MAPPING REPLACE pg_catalog.spanish_stem WITH public.search_spanish_all_stem;

CREATE TABLE public.search_source (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind text NOT NULL CHECK (kind IN ('block_version', 'topic_title', 'comment', 'document_file', 'dataset_file', 'dataset_url')),
    block_version_id text REFERENCES public.block_version(id) ON DELETE CASCADE,
    title_edit_id text REFERENCES public.edit(id) ON DELETE CASCADE,
    comment_id text REFERENCES public.comment(id) ON DELETE CASCADE,
    file_id text REFERENCES public.file(id) ON DELETE CASCADE,
    source_url text,
    extractor_version integer NOT NULL DEFAULT 1 CHECK (extractor_version > 0),
    content_hash text,
    indexed_at timestamptz,
    last_checked_at timestamptz,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'failed')),
    generation bigint NOT NULL DEFAULT 1,
    indexed_generation bigint NOT NULL DEFAULT 0,
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    retry_at timestamptz NOT NULL DEFAULT now(),
    lease_token uuid,
    lease_until timestamptz,
    last_error text,
    CHECK (generation >= indexed_generation),
    CHECK ((lease_token IS NULL) = (lease_until IS NULL)),
    CHECK (num_nonnulls(block_version_id, title_edit_id, comment_id, file_id, source_url) = 1),
    CHECK ((kind = 'block_version' AND block_version_id IS NOT NULL)
        OR (kind = 'topic_title' AND title_edit_id IS NOT NULL)
        OR (kind = 'comment' AND comment_id IS NOT NULL)
        OR (kind IN ('document_file', 'dataset_file') AND file_id IS NOT NULL)
        OR (kind = 'dataset_url' AND source_url IS NOT NULL)),
    UNIQUE (block_version_id), UNIQUE (title_edit_id), UNIQUE (comment_id),
    UNIQUE (kind, file_id), UNIQUE (source_url)
);
CREATE INDEX search_source_pending_idx ON public.search_source(retry_at, id)
    WHERE indexed_generation < generation;

CREATE TABLE public.search_entry (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_id bigint NOT NULL REFERENCES public.search_source(id) ON DELETE CASCADE,
    segment_number integer NOT NULL CHECK (segment_number >= 0),
    block_type_id text REFERENCES public.block_type(id),
    title_text text NOT NULL DEFAULT '',
    body_text text NOT NULL DEFAULT '',
    location jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(location) = 'object'),
    search_config regconfig NOT NULL DEFAULT 'public.search_spanish_all'::regconfig,
    is_visible boolean NOT NULL DEFAULT false,
    is_current boolean NOT NULL DEFAULT false,
    indexed_at timestamptz NOT NULL DEFAULT now(),
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector(search_config, title_text), 'A') ||
        setweight(to_tsvector(search_config, body_text), 'B')
    ) STORED,
    CHECK (NOT is_current OR is_visible),
    UNIQUE (source_id, segment_number)
);
CREATE INDEX search_entry_current_gin ON public.search_entry USING gin(search_vector)
    WHERE is_visible AND is_current;
CREATE INDEX search_entry_history_gin ON public.search_entry USING gin(search_vector)
    WHERE is_visible;
CREATE INDEX search_entry_current_type_idx ON public.search_entry(block_type_id, id)
    WHERE is_visible AND is_current;
CREATE INDEX search_entry_history_type_idx ON public.search_entry(block_type_id, id)
    WHERE is_visible;

CREATE TABLE public.search_reference (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_id bigint NOT NULL REFERENCES public.search_source(id) ON DELETE CASCADE,
    topic_id text NOT NULL REFERENCES public.topic(id) ON DELETE CASCADE,
    block_version_id text REFERENCES public.block_version(id) ON DELETE CASCADE,
    title_edit_id text REFERENCES public.edit(id) ON DELETE CASCADE,
    comment_id text REFERENCES public.comment(id) ON DELETE CASCADE,
    is_visible boolean NOT NULL DEFAULT false,
    is_current boolean NOT NULL DEFAULT false,
    is_selected boolean NOT NULL DEFAULT false,
    is_deleted boolean NOT NULL DEFAULT false,
    CHECK (num_nonnulls(block_version_id, title_edit_id, comment_id) = 1),
    CHECK (NOT is_current OR is_visible),
    UNIQUE (source_id, block_version_id), UNIQUE (source_id, title_edit_id), UNIQUE (source_id, comment_id)
);
CREATE INDEX search_reference_current_idx ON public.search_reference(source_id, topic_id)
    WHERE is_visible AND is_current;
CREATE INDEX search_reference_history_idx ON public.search_reference(source_id, topic_id)
    WHERE is_visible;
CREATE INDEX search_reference_topic_idx ON public.search_reference(topic_id, source_id);
CREATE INDEX search_reference_selected_idx ON public.search_reference(topic_id, block_version_id) WHERE is_selected;
CREATE TABLE public.notification (
    id text PRIMARY KEY,
    recipient_id text NOT NULL REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    actor_id text NOT NULL REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    kind text NOT NULL CHECK (kind IN ('comment', 'reply', 'replica', 'positive_vote', 'edit')),
    source_id text NOT NULL,
    topic_id text NOT NULL REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    block_number text,
    target_id text NOT NULL,
    document_block_id text,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at timestamptz,
    UNIQUE (recipient_id, kind, source_id)
);

CREATE INDEX notification_recipient_created_idx ON public.notification(recipient_id, created_at DESC, id DESC);
CREATE INDEX notification_recipient_unread_idx ON public.notification(recipient_id) WHERE read_at IS NULL;
ALTER TABLE public.notification DROP CONSTRAINT notification_kind_check;
ALTER TABLE public.notification ADD CONSTRAINT notification_kind_check
    CHECK (kind IN ('comment', 'reply', 'replica', 'rejection', 'positive_vote', 'edit'));

CREATE TABLE public.dataset_source (
    id text PRIMARY KEY,
    file_id text REFERENCES public.file(id) ON DELETE CASCADE,
    source_url text,
    snapshot_id uuid,
    checked_at timestamptz,
    etag text,
    last_modified text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','checking','preparing','ready','failed')),
    error text,
    lease_token uuid,
    lease_until timestamptz,
    CHECK ((file_id IS NULL) <> (source_url IS NULL))
);
CREATE TABLE public.dataset_snapshot (
    id uuid PRIMARY KEY,
    source_id text NOT NULL REFERENCES public.dataset_source(id) ON DELETE CASCADE,
    bucket text NOT NULL,
    key text NOT NULL UNIQUE,
    content_hash text NOT NULL,
    columns jsonb NOT NULL,
    csv_options jsonb NOT NULL,
    row_count integer NOT NULL CHECK (row_count >= 0),
    size_bytes bigint NOT NULL,
    column_bytes jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    retired_at timestamptz
);
ALTER TABLE public.dataset_source ADD CONSTRAINT dataset_source_snapshot_fk FOREIGN KEY (snapshot_id) REFERENCES public.dataset_snapshot(id);
CREATE INDEX dataset_snapshot_retired_idx ON public.dataset_snapshot(retired_at) WHERE retired_at IS NOT NULL;

-- Backfill source identities without downloading or preparing any dataset.
ALTER TABLE public.dataset ADD COLUMN source_id text;

INSERT INTO public.dataset_source (id, file_id, source_url)
SELECT encode(sha256(convert_to(CASE WHEN d.file_id IS NOT NULL
    THEN 'file:' || d.file_id ELSE 'url:' || d.source_url END, 'UTF8')), 'hex'),
    d.file_id, d.source_url
FROM (SELECT DISTINCT file_id, source_url FROM public.dataset) d
WHERE NOT EXISTS (
    SELECT 1 FROM public.dataset_source s
    WHERE s.file_id = d.file_id OR s.source_url = d.source_url
)
ON CONFLICT (id) DO NOTHING;

UPDATE public.dataset d SET source_id = s.id
FROM public.dataset_source s
WHERE s.file_id = d.file_id OR s.source_url = d.source_url;

ALTER TABLE public.dataset ALTER COLUMN source_id SET NOT NULL;
ALTER TABLE public.dataset ADD CONSTRAINT dataset_source_id_fkey
    FOREIGN KEY (source_id) REFERENCES public.dataset_source(id) ON DELETE RESTRICT;
CREATE INDEX dataset_source_id_idx ON public.dataset(source_id);
CREATE INDEX dataset_source_file_id_idx ON public.dataset_source(file_id) WHERE file_id IS NOT NULL;
CREATE INDEX dataset_source_url_idx ON public.dataset_source USING hash(source_url) WHERE source_url IS NOT NULL;

ALTER TABLE public.dataset DROP CONSTRAINT dataset_source_check;
ALTER TABLE public.dataset DROP COLUMN file_id, DROP COLUMN source_url;

ALTER TABLE public.visualization ADD COLUMN query_mode text NOT NULL DEFAULT 'auto'
    CHECK (query_mode IN ('auto', 'custom'));
ALTER TABLE public.visualization ALTER COLUMN query_mode DROP DEFAULT;

ALTER TABLE public.dataset_source
    ADD COLUMN source_format text NOT NULL DEFAULT 'csv' CHECK (source_format IN ('csv', 'json')),
    ADD COLUMN jq_filter text,
    ADD CONSTRAINT dataset_source_jq_check CHECK (
        jq_filter IS NULL OR (source_format = 'json' AND length(btrim(jq_filter)) > 0 AND length(jq_filter) <= 20000));
ALTER TABLE public.dataset_source ALTER COLUMN source_format DROP DEFAULT;

-- Include old search sources even when they no longer have a visible reference.
INSERT INTO public.dataset_source(id, file_id, source_url, source_format, jq_filter)
SELECT encode(sha256(convert_to(CASE WHEN kind = 'dataset_file' THEN 'file:' || file_id ELSE 'url:' || source_url END, 'UTF8')), 'hex'),
    CASE WHEN kind = 'dataset_file' THEN file_id END,
    CASE WHEN kind = 'dataset_url' THEN source_url END, 'csv', NULL
FROM public.search_source WHERE kind IN ('dataset_file', 'dataset_url')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.search_source ADD COLUMN dataset_source_id text REFERENCES public.dataset_source(id) ON DELETE CASCADE;
DO $$ DECLARE constraint_name text; BEGIN
    FOR constraint_name IN SELECT conname FROM pg_constraint
        WHERE conrelid = 'public.search_source'::regclass AND contype = 'c'
          AND (pg_get_constraintdef(oid) LIKE '%kind%' OR pg_get_constraintdef(oid) LIKE '%num_nonnulls%')
    LOOP EXECUTE format('ALTER TABLE public.search_source DROP CONSTRAINT %I', constraint_name); END LOOP;
END $$;
UPDATE public.search_source SET
    dataset_source_id = encode(sha256(convert_to(CASE WHEN kind = 'dataset_file' THEN 'file:' || file_id ELSE 'url:' || source_url END, 'UTF8')), 'hex'),
    kind = 'dataset', file_id = NULL
WHERE kind IN ('dataset_file', 'dataset_url');
ALTER TABLE public.search_source DROP COLUMN source_url;
ALTER TABLE public.search_source
    ADD CONSTRAINT search_source_kind_check CHECK (kind IN ('block_version', 'topic_title', 'comment', 'document_file', 'dataset')),
    ADD CONSTRAINT search_source_owner_count CHECK (num_nonnulls(block_version_id, title_edit_id, comment_id, file_id, dataset_source_id) = 1),
    ADD CONSTRAINT search_source_owner_kind CHECK (
        (kind = 'block_version' AND block_version_id IS NOT NULL)
        OR (kind = 'topic_title' AND title_edit_id IS NOT NULL)
        OR (kind = 'comment' AND comment_id IS NOT NULL)
        OR (kind = 'document_file' AND file_id IS NOT NULL)
        OR (kind = 'dataset' AND dataset_source_id IS NOT NULL)),
    ADD CONSTRAINT search_source_dataset_unique UNIQUE (dataset_source_id);

INSERT INTO public.block_type(id, name) VALUES ('tabla', 'Tabla');

ALTER TABLE public.document ADD COLUMN source_url text;

CREATE TABLE public.api_token (
    id uuid PRIMARY KEY,
    user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
    name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80),
    token_hash text NOT NULL UNIQUE CHECK (length(token_hash) = 64),
    token_prefix text NOT NULL CHECK (length(token_prefix) = 11),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at)
);
CREATE INDEX api_token_user_idx ON public.api_token(user_id, created_at DESC);

CREATE TABLE public.api_rate_limit (
    policy text NOT NULL,
    client_key text NOT NULL,
    hits integer NOT NULL CHECK (hits >= 0),
    expires_at timestamptz NOT NULL,
    PRIMARY KEY (policy, client_key)
);
CREATE INDEX api_rate_limit_expires_idx ON public.api_rate_limit(expires_at);

ALTER TABLE public.topic ADD COLUMN visibility text NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public', 'private'));

CREATE TABLE public.topic_member (
    topic_id text NOT NULL REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('member', 'admin')),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (topic_id, user_id)
);
CREATE INDEX topic_member_user_idx ON public.topic_member(user_id, topic_id);

CREATE TABLE public.topic_invitation (
    id uuid PRIMARY KEY,
    topic_id text NOT NULL REFERENCES public.topic(id) ON UPDATE CASCADE ON DELETE CASCADE,
    recipient_id text NOT NULL REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE CASCADE,
    inviter_id text NOT NULL REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    role text NOT NULL CHECK (role IN ('member', 'admin')),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
    created_at timestamptz NOT NULL DEFAULT now(),
    resolved_at timestamptz,
    CHECK ((status = 'pending') = (resolved_at IS NULL))
);
CREATE UNIQUE INDEX topic_invitation_pending_idx ON public.topic_invitation(topic_id, recipient_id) WHERE status = 'pending';
CREATE INDEX topic_invitation_recipient_idx ON public.topic_invitation(recipient_id, created_at DESC);

ALTER TABLE public.notification DROP CONSTRAINT notification_kind_check;
ALTER TABLE public.notification ADD CONSTRAINT notification_kind_check
    CHECK (kind IN ('comment', 'reply', 'replica', 'rejection', 'positive_vote', 'edit', 'topic_invitation'));
ALTER TABLE public.notification ADD COLUMN invitation_id uuid REFERENCES public.topic_invitation(id) ON DELETE CASCADE;
ALTER TABLE public.notification ADD CONSTRAINT notification_invitation_check
    CHECK ((kind = 'topic_invitation') = (invitation_id IS NOT NULL));
CREATE UNIQUE INDEX notification_invitation_idx ON public.notification(invitation_id) WHERE invitation_id IS NOT NULL;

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

INSERT INTO public.category (id, name, kind, position)
VALUES ('datos', 'Datos', 'activity', 23);

INSERT INTO public.category_level (category_id, level, points, name)
SELECT 'datos', level, points, 'Datos ' || level
FROM (VALUES (1,100),(2,500),(3,2000),(4,50000),(5,1000000)) AS levels(level,points);

-- Existing accounts have no known registration timestamp.
ALTER TABLE public."user" ADD COLUMN created_at timestamp with time zone;
ALTER TABLE public."user" ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

INSERT INTO public.category (id, name, kind, position)
VALUES ('salud', 'Salud', 'area', 24)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.category_level (category_id, level, points, name)
SELECT 'salud', level, points, 'Salud ' || level
FROM (VALUES (1,100),(2,500),(3,2000),(4,50000),(5,1000000)) AS levels(level,points)
ON CONFLICT (category_id, level) DO NOTHING;

INSERT INTO public.category (id, name, kind, position)
VALUES ('religion', 'Religión', 'area', 25)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.category_level (category_id, level, points, name)
SELECT 'religion', level, points, 'Religión ' || level
FROM (VALUES (1,100),(2,500),(3,2000),(4,50000),(5,1000000)) AS levels(level,points)
ON CONFLICT (category_id, level) DO NOTHING;
