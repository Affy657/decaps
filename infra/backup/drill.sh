source /scripts/server.sh

fail() {
  local reason="$1"
  echo "$reason" >&2
  exit 1
}

query() {
  local address="$1" command="$2"
  psql "$address" --no-psqlrc --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --command="$command"
}

create_database() {
  local name="$1"
  gosu postgres createdb --host=/tmp --port=5500 "$name"
}

must_refuse() {
  local reason="$1" script="$2" address="$3"
  shift 3
  local answer
  if answer="$(DATABASE_URI="$address" bash -euo pipefail "/scripts/$script" "$@" 2>&1)"; then
    fail "$script accepted what it must refuse: $reason"
  fi
  [[ "$answer" == *"$reason"* ]] || fail "$script refused for another reason: $answer"
}

mkdir -p /backups
start_server /tmp/drill 5500
create_database decaps
create_database restored
create_database occupied
owner="$(address_of postgres 5500 decaps)"
reader="$(address_of decaps_backup 5500 decaps)"
restored="$(address_of postgres 5500 restored)"
occupied="$(address_of postgres 5500 occupied)"

address="$(psql "$owner" --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --file=/scripts/account.sql | tail -n 1)"
[[ "$address" == postgresql://decaps_backup* && "$address" == *@HOST/decaps\?sslmode=verify-full\&sslrootcert=system ]] ||
  fail 'The account of the backup came without its address.'
[[ "$(query "$owner" "select rolpassword is not null from pg_authid where rolname = 'decaps_backup'")" == t ]] ||
  fail 'The account of the backup has no password.'
query "$owner" 'create table "__EFMigrationsHistory" (migration_id text primary key)'
psql "$owner" --quiet --set=ON_ERROR_STOP=1 --file=/scripts/reader.sql
query "$owner" 'create table added_later (id serial primary key, name text)'
query "$owner" "insert into added_later (name) values ('Bière d''été')"
query "$occupied" 'create table something (id int)'

if query "$reader" "insert into added_later (name) values ('No')" 2>/dev/null; then
  fail 'The account of the backup can write.'
fi

must_refuse 'holds no migration' backup.sh "$reader"
[[ -z "$(ls /backups)" ]] || fail 'A backup that does not restore was kept.'

query "$owner" "insert into \"__EFMigrationsHistory\" values ('First')"
DATABASE_URI="$reader" bash -euo pipefail /scripts/backup.sh
file="$(ls /backups)"

must_refuse 'already holds 1 tables' restore.sh "$occupied" "$file"
DATABASE_URI="$restored" bash -euo pipefail /scripts/restore.sh "$file"
[[ "$(query "$restored" 'select name from added_later')" == "Bière d'été" ]] || fail 'The data did not come back.'

echo 'Saved with a reading account, restored, and refused what it must refuse.'
