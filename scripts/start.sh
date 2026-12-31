#!/bin/sh
set -eu
umask 077
# Credentials live outside the persistent practice and state volumes.
config="$HOME/.config/go-tutor"
mkdir -p "$config"
tmp=$(mktemp "$config/login.XXXXXX")
password=$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')
[ "${#password}" -eq 48 ] || exit 1
printf 'password: %s\n' "$password" > "$tmp"
mv -f "$tmp" "$config/config.yaml"
unset password PASSWORD HASHED_PASSWORD
if [ ! -e main.go ] && [ ! -L main.go ]; then
  touch main.go
fi
if [ ! -e go.mod ] && [ ! -L go.mod ]; then
  printf 'module example.com/practice\n\ngo 1.22\n' > go.mod
fi
/usr/lib/code-server/lib/node /opt/coach/localcoach.go-drill-coach/src/course.js || echo 'Could not prepare all lesson files.' >&2
echo 'Open http://127.0.0.1:8787 and use go-tutor password in a local terminal.'
exec code-server --config "$config/config.yaml" --auth password --bind-addr 0.0.0.0:8080 --disable-telemetry --disable-update-check \
  --extensions-dir /opt/coach --user-data-dir /home/coder/state /home/coder/practice
