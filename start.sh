#!/bin/sh
set -eu
if [ ! -e main.go ]; then
  touch main.go
fi
export PASSWORD="$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')"
printf 'Open http://127.0.0.1:8787 and enter this temporary password: %s\n' "$PASSWORD"
exec code-server --auth password --bind-addr 0.0.0.0:8080 --disable-telemetry --disable-update-check \
  --extensions-dir /opt/coach --user-data-dir /home/coder/state /home/coder/practice
