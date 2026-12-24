start_server() {
  local folder="$1" port="$2"
  install -d -o postgres "$folder"
  gosu postgres initdb --auth=trust --encoding=UTF8 --locale=C.UTF-8 --pgdata="$folder" >/dev/null
  gosu postgres pg_ctl start --wait --silent --log="$folder/server.log" --pgdata="$folder" \
    --options="-c listen_addresses='' -c port=$port -c unix_socket_directories=/tmp"
}

stop_server() {
  local folder="$1"
  gosu postgres pg_ctl stop --silent --mode=immediate --pgdata="$folder"
}

address_of() {
  local user="$1" port="$2" database="$3"
  echo "postgresql://$user@/$database?host=/tmp&port=$port"
}
