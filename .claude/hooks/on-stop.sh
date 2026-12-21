#!/usr/bin/env bash
# Stop-hook: Claude stopt pas als scripts/check.sh slaagt. Exit 2 stuurt hem terug, na drie pogingen laat de hook los.
cd "$CLAUDE_PROJECT_DIR" || exit 0
[ -z "$(git status --porcelain 2>/dev/null)" ] && exit 0

id=$(basename "$PWD")
log="${TMPDIR:-/tmp}/check-$id.log"
tries="${TMPDIR:-/tmp}/check-$id.tries"

if bash scripts/check.sh >"$log" 2>&1; then
  rm -f "$tries"
  exit 0
fi

n=$(( $(cat "$tries" 2>/dev/null || echo 0) + 1 ))
if [ "$n" -gt 3 ]; then
  rm -f "$tries"
  echo '{"systemMessage": "scripts/check.sh faalt na drie pogingen nog steeds, kijk zelf even."}'
  exit 0
fi
echo "$n" >"$tries"

tail -n 80 "$log" | tail -c 8000 >&2
echo "scripts/check.sh faalt (poging $n van 3). Klopt een check niet of kun je iets niet bereiken, werk er dan niet omheen maar zeg wat je tegenhoudt." >&2
exit 2
