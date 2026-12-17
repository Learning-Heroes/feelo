#!/usr/bin/env bash
# intake.sh types INTAKE once per tick, never while the orchestrator is busy, and starts/stops cleanly. Run: bash scripts/intake.test.sh
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); d=$(mktemp -d); trap 'bash "$here/intake.sh" stop >/dev/null 2>&1 || true; rm -rf "$d"' EXIT
cd "$d" && git init -q repo && cd repo
printf '#!/bin/sh\necho "$1 $2" >> "%s/sent"\n' "$d" > "$d/send"; chmod +x "$d/send"; export FACTORY_SEND="$d/send"
touch "$d/sent"

bash "$here/intake.sh" once | grep -q 'INTAKE sent'
[ "$(wc -l < "$d/sent" | tr -d ' ')" = 1 ] || { echo "idle: not sent once"; exit 1; }
FACTORY_AGENT_STATUS=working bash "$here/intake.sh" once | grep -q 'busy'
[ "$(wc -l < "$d/sent" | tr -d ' ')" = 1 ] || { echo "busy: sent anyway"; exit 1; }

FACTORY_INTAKE_SECS=1 bash "$here/intake.sh" start | grep -q 'ticker on'
bash "$here/intake.sh" start | grep -q 'already running'
sleep 3
[ "$(wc -l < "$d/sent" | tr -d ' ')" -ge 3 ] || { echo "ticker did not tick"; exit 1; }
bash "$here/intake.sh" stop | grep -q 'ticker off'
bash "$here/intake.sh" status | grep -q '^off'
echo "intake: ok"
