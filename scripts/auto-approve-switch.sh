#!/usr/bin/env bash
# The human's switch for the checkpoint-1 bypass (decisions/0021). Agents cannot run it: the hook blocks it.
# Usage: scripts/auto-approve-switch.sh on [hours] | off | status
# While it is on, specs of tasks that came from the Notion intake are approved by scripts/auto-approve.sh.
# It expires by itself (default 8 h): it is a bypass for a session, not a setting.
set -euo pipefail
f="$(git rev-parse --path-format=absolute --git-common-dir)/factory-auto-approve"
case "${1:-status}" in
  on)
    h="${2:-8}"
    echo "$(( $(date +%s) + h * 3600 )) $(git config user.name || echo unknown), $(date '+%F %H:%M')" > "$f"
    echo "ON for ${h} h. Specs of intake tasks (up to ${FACTORY_AUTO_MAX_SP:-5} SP, no 'Open:' lines, no overlap) are approved WITHOUT a human reading them."
    echo "The PR says so. Turn it off with: scripts/auto-approve-switch.sh off" ;;
  off) rm -f "$f"; echo "OFF: specs wait for a human again." ;;
  status)
    if [ -f "$f" ] && [ "$(cut -d' ' -f1 "$f")" -gt "$(date +%s)" ]; then echo "ON: $(cut -d' ' -f2- "$f")"; else echo "OFF"; fi ;;
  *) echo "usage: scripts/auto-approve-switch.sh on [hours] | off | status"; exit 2 ;;
esac
