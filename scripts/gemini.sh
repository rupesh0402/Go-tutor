#!/usr/bin/env bash
set -eu
mode=$1
shift
case "$mode" in
  cli) command -v gemini >/dev/null || { echo 'Install with npm install -g @google/gemini-cli' >&2; exit 1; } ;;
  draft) if [[ $# == 0 ]]; then echo 'Usage: npm run draft -- "Go topic"' >&2; exit 1; fi ;;
  *) exit 2 ;;
esac
if [[ -z ${GEMINI_API_KEY:-} ]]; then
  [[ -t 0 ]] || { echo 'Set GEMINI_API_KEY or use an interactive terminal.' >&2; exit 1; }
  IFS= read -rs -p 'Gemini API key (hidden): ' GEMINI_API_KEY
  printf '\n' >&2
fi
[[ -n $GEMINI_API_KEY ]] || exit 1
export GEMINI_API_KEY
unset GOOGLE_API_KEY GOOGLE_GENAI_USE_VERTEXAI GOOGLE_GENAI_USE_GCA
if [[ $mode == cli ]]; then exec gemini "$@"; fi
exec node scripts/draft.js "$@"
