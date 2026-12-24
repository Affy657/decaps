do $$
declare
  password text := gen_random_uuid()::text || gen_random_uuid()::text;
begin
  create role decaps_backup login;
  execute format('alter role decaps_backup password %L', password);
  perform set_config(
    'decaps.backup_database_uri',
    format('postgresql://decaps_backup:%s@HOST/%s?sslmode=verify-full&sslrootcert=system', password, current_database()),
    false
  );
end $$;
select current_setting('decaps.backup_database_uri') as backup_database_uri;
