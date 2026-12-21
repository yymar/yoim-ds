#!/usr/bin/env bash
# Alle checks die Claude moet halen voordat hij stopt (Stop-hook) en die jij draait voor een commit.
cd "$(dirname "$0")/.." || exit 1
BASE=main
fail=0
run() { echo "== $*"; "$@" || { echo "FAALT: $*"; fail=1; }; }

run npm test
run npm run typecheck

# Alleen nieuwe regels: bestaande bestanden (zoals supabase/config.toml) hebben er nog een paar.
base=$(git merge-base HEAD "origin/$BASE" 2>/dev/null || git rev-parse HEAD)
skip=(':!package-lock.json' ':!composer.lock' ':!AGENTS.md' ':!CLAUDE.md' ':!scripts/check.sh')
new=$(
  git diff "$base" -U0 -- . "${skip[@]}" | grep '^+' | grep -v '^+++ '
  git ls-files -z --others --exclude-standard -- . "${skip[@]}" | xargs -0 cat 2>/dev/null
)
dashes=$(printf '\342\200\224\n\342\200\223')
if grep -F "$dashes" <<<"$new"; then echo "FAALT: em- of en-dash in een nieuwe regel"; fail=1; fi
if grep -E '/Users/[a-z]|[A-Z]:/d/repositories' <<<"$new"; then echo "FAALT: absoluut pad naar een andere repo"; fail=1; fi

exit $fail
