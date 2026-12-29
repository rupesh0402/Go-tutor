#!/bin/sh
set -eu
cd "$(dirname "$0")"
for file in *.sh go-tutor; do sh -n "$file"; done
bash -n scripts/gemini.sh
for file in *.js lessons/*.js projects/*.js scripts/*.js; do node --check "$file"; done
test -z "$(gofmt -l inspect.go projects/wordfreq/*.go)" || { echo 'Format inspect.go with gofmt.' >&2; exit 1; }
go vet inspect.go
node --test tests/*.test.js
