#!/bin/sh
set -eu
if [ ! -e main.go ]; then
  touch main.go
fi
if [ ! -e go.mod ]; then
  printf 'module example.com/practice\n\ngo 1.22\n' > go.mod
fi
/usr/lib/code-server/lib/node /opt/coach/localcoach.go-drill-coach/course.js || echo 'Could not prepare all lesson files.' >&2
export PASSWORD="$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')"
printf 'Open http://127.0.0.1:8787 and enter this temporary password: %s\n' "$PASSWORD"
exec code-server --auth password --bind-addr 0.0.0.0:8080 --disable-telemetry --disable-update-check \
  --extensions-dir /opt/coach --user-data-dir /home/coder/state /home/coder/practice
