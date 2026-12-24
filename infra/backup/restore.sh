file="/backups/$1"

query() {
  psql "$DATABASE_URI" --no-psqlrc --tuples-only --no-align --set=ON_ERROR_STOP=1 --command="$1"
}

tables="$(query "select count(*) from pg_tables where schemaname not in ('pg_catalog', 'information_schema')")"
if [[ "$tables" != 0 ]]; then
  echo "This database already holds $tables tables. A backup goes into an empty one." >&2
  exit 1
fi

pg_restore --exit-on-error --single-transaction --no-owner --no-privileges --dbname="$DATABASE_URI" "$file"

migrations="$(query 'select count(*) from "__EFMigrationsHistory"')"
if [[ "$migrations" == 0 ]]; then
  echo 'The backup holds no migration: it is not the database of the app.' >&2
  exit 1
fi

echo "$1 is restored, with $migrations migrations."
