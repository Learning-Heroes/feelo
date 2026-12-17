#!/usr/bin/env bash
# Makes the orchestrator read Notion (decisions/0022): types `INTAKE` into its herdr pane. No model, no tokens
# of its own, no cron job inside the session.
# Usage: scripts/intake.sh once     force one pass now
#        scripts/intake.sh start    background ticker, one pass now and then every FACTORY_INTAKE_SECS (300)
#        scripts/intake.sh stop | status
# It skips a tick while the orchestrator is busy, so passes never pile up.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
self="$(cd "$(dirname "$0")" && pwd)/intake.sh"
common=$(git rev-parse --path-format=absolute --git-common-dir)
pidf="$common/factory-intake.pid"; log="$common/factory-intake.log"

once() {
  local row pane st
  if [ -n "${FACTORY_SEND:-}" ]; then pane=orchestrator; st="${FACTORY_AGENT_STATUS:-idle}"
  else
    row=$(herdr agent list | jq -c '[.result.agents[] | select(.terminal_title_stripped == "feelo-orchestrator")][0] // empty')
    [ -n "$row" ] || { echo "$(date +%T) no orchestrator pane: start it with 'claude --agent feelo-orchestrator'"; return 1; }
    pane=$(jq -r .pane_id <<<"$row"); st=$(jq -r .agent_status <<<"$row")
  fi
  case "$st" in idle|done) ;; *) echo "$(date +%T) orchestrator busy ($st): skipped"; return 0 ;; esac
  if [ -n "${FACTORY_SEND:-}" ]; then "$FACTORY_SEND" orchestrator INTAKE; else herdr agent prompt "$pane" INTAKE >/dev/null; fi
  echo "$(date +%T) INTAKE sent to $pane"
}

running() { kill -0 "$(cat "$pidf" 2>/dev/null)" 2>/dev/null; }

case "${1:-once}" in
  once) once ;;
  start)
    running && { echo "already running (pid $(cat "$pidf"))"; exit 0; }
    nohup bash -c 'while :; do bash "$1" once; sleep "$2"; done' _ "$self" "${FACTORY_INTAKE_SECS:-300}" >>"$log" 2>&1 &
    echo $! > "$pidf"; echo "ticker on (pid $!), every ${FACTORY_INTAKE_SECS:-300}s, log: $log" ;;
  stop) if running; then kill "$(cat "$pidf")" && rm -f "$pidf" && echo "ticker off"; else echo "not running"; fi ;;
  status) if running; then echo "on (pid $(cat "$pidf"))"; tail -2 "$log" 2>/dev/null; else echo "off"; fi ;;
  *) echo "usage: scripts/intake.sh once | start | stop | status"; exit 2 ;;
esac
