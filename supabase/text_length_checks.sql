-- Text length limits (added 2026-12-21). Paste into Supabase -> SQL Editor -> New query, then Run.
-- Safe to re-run. New databases created from schema.sql already include these checks.
-- If a statement fails, an existing row is longer than the limit: shorten that value and run again.
-- Limits are generous so the anonymous-pilot workflow (add a name, paste a hangar, mark attendance) keeps working.

alter table pilots drop constraint if exists pilots_name_len;
alter table pilots add constraint pilots_name_len check (char_length(name) <= 80);
alter table pilots drop constraint if exists pilots_notes_len;
alter table pilots add constraint pilots_notes_len check (char_length(notes) <= 4000);

alter table pilot_mechs drop constraint if exists pilot_mechs_variant_len;
alter table pilot_mechs add constraint pilot_mechs_variant_len check (char_length(variant) <= 40);

alter table custom_mechs drop constraint if exists custom_mechs_code_len;
alter table custom_mechs add constraint custom_mechs_code_len check (char_length(code) <= 40);
alter table custom_mechs drop constraint if exists custom_mechs_chassis_len;
alter table custom_mechs add constraint custom_mechs_chassis_len check (char_length(chassis) <= 80);
alter table custom_mechs drop constraint if exists custom_mechs_kind_len;
alter table custom_mechs add constraint custom_mechs_kind_len check (char_length(kind) <= 32);

alter table builds drop constraint if exists builds_name_len;
alter table builds add constraint builds_name_len check (char_length(name) <= 120);
alter table builds drop constraint if exists builds_chassis_len;
alter table builds add constraint builds_chassis_len check (char_length(chassis) <= 80);
alter table builds drop constraint if exists builds_variant_len;
alter table builds add constraint builds_variant_len check (variant is null or char_length(variant) <= 40);
alter table builds drop constraint if exists builds_link_len;
alter table builds add constraint builds_link_len check (char_length(link) <= 2048);
alter table builds drop constraint if exists builds_code_len;
alter table builds add constraint builds_code_len check (char_length(code) <= 8000);
alter table builds drop constraint if exists builds_notes_len;
alter table builds add constraint builds_notes_len check (char_length(notes) <= 4000);

alter table maps drop constraint if exists maps_name_len;
alter table maps add constraint maps_name_len check (char_length(name) <= 80);

alter table rulesets drop constraint if exists rulesets_name_len;
alter table rulesets add constraint rulesets_name_len check (char_length(name) <= 80);

alter table events drop constraint if exists events_name_len;
alter table events add constraint events_name_len check (char_length(name) <= 120);
alter table events drop constraint if exists events_notes_len;
alter table events add constraint events_notes_len check (char_length(notes) <= 4000);

alter table attendance drop constraint if exists attendance_request_len;
alter table attendance add constraint attendance_request_len check (char_length(request) <= 500);

alter table drops drop constraint if exists drops_notes_len;
alter table drops add constraint drops_notes_len check (char_length(notes) <= 4000);

do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'drop_templates'
  ) then
    alter table drop_templates drop constraint if exists drop_templates_name_len;
    alter table drop_templates add constraint drop_templates_name_len check (char_length(name) <= 120);
    alter table drop_templates drop constraint if exists drop_templates_notes_len;
    alter table drop_templates add constraint drop_templates_notes_len check (char_length(notes) <= 4000);
  end if;
end $$;
