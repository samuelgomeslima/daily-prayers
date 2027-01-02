-- The app no longer records with Siri. What was recorded with it stays, as it is in the same tables
-- as everything else. In production this was run by hand in the SQL editor, so it is not in the
-- list of migrations there. "if exists" makes it harmless to run again.
drop function if exists public.siri_record(text, date, uuid, text, smallint, uuid);
drop function if exists public.siri_plan(text);
drop function if exists public.remove_siri_key();
drop function if exists public.create_siri_key(text);
drop function if exists public.siri_key();
drop table if exists private.siri_keys;
