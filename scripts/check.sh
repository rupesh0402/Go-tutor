#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
for file in scripts/*.sh go-tutor; do sh -n "$file"; done
bash -n scripts/gemini.sh
for file in src/*.js src/app/*.js src/lessons/*/*.js src/projects/*.js src/commands/*.js src/content/*.js src/content/topics/*/*.js scripts/*.js tests/*.js; do node --check "$file"; done
test -z "$(gofmt -l src/inspect.go src/projects/wordfreq/*.go)" || { echo 'Format src/inspect.go with gofmt.' >&2; exit 1; }
go vet src/inspect.go
node --test tests/*.test.js
