grant usage on schema public to decaps_backup;
grant select on all tables in schema public to decaps_backup;
grant select on all sequences in schema public to decaps_backup;
alter default privileges in schema public grant select on tables to decaps_backup;
alter default privileges in schema public grant select on sequences to decaps_backup;
