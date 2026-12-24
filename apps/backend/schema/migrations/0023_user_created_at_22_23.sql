-- Existing accounts have no known registration timestamp.
ALTER TABLE public."user" ADD COLUMN created_at timestamp with time zone;
ALTER TABLE public."user" ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
