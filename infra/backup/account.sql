create role decaps_backup login;
select set_config('decaps.backup_password', gen_random_uuid()::text || gen_random_uuid()::text, false) is not null as password_ready;
do $$ begin
  execute format('alter role decaps_backup password %L', current_setting('decaps.backup_password'));
end $$;
select format(
  'postgresql://decaps_backup:%s@HOST/%s?sslmode=verify-full&sslrootcert=system',
  current_setting('decaps.backup_password'),
  current_database()
) as backup_database_uri;
