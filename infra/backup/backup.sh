source /scripts/server.sh

name="decaps-$(date -u +%Y-%m-%dT%H-%M-%SZ).dump"
draft="$name.part"
trial="$(mktemp -d)"

clean_up() {
  rm -f "/backups/$draft"
  stop_server "$trial"
}
trap clean_up EXIT

start_server "$trial" 5600
gosu postgres createdb --host=/tmp --port=5600 trial

pg_dump --format=custom --no-owner --no-privileges --file="/backups/$draft" "$DATABASE_URI"
DATABASE_URI="$(address_of postgres 5600 trial)" bash -euo pipefail /scripts/restore.sh "$draft"
mv "/backups/$draft" "/backups/$name"
