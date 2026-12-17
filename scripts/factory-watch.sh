#!/usr/bin/env bash
# Side panel for the class: the agents of the factory running right now, one line each.
# Reads Claude Code's own session logs (read-only, no model, no tokens). One block per worktree.
# Usage: scripts/factory-watch.sh [--once]      Ctrl-C to leave. Refreshes every 2 s.
set -uo pipefail

PROJECTS="${CLAUDE_PROJECTS:-$HOME/.claude/projects}"
KEEP=12   # agents shown per worktree
mtime() { stat -c %Y "$1" 2>/dev/null || stat -f %m "$1"; }  # GNU first: on Linux `stat -f` succeeds with filesystem info

render() {
  now=$(date +%s)
  echo "FACTORY · $(date +%H:%M:%S)"
  git worktree list --porcelain | sed -n 's/^worktree //p' | while read -r wt; do
    # Claude Code keeps a project's logs in a folder named after its path (/ and . become -).
    dir="$PROJECTS/$(echo "$wt" | tr '/.' '--')"
    session=$(ls -td "$dir"/*/ 2>/dev/null | head -1)
    echo
    echo "▸ $(basename "$wt")  ($(git -C "$wt" branch --show-current))"
    [ -d "${session}subagents" ] || { echo "    (no agents yet)"; continue; }
    for meta in $(ls -tr "${session}subagents"/*.meta.json | tail -$KEEP); do
      log="${meta%.meta.json}.jsonl"
      type=$(jq -r .agentType "$meta"); desc=$(jq -r .description "$meta")
      calls=$(grep -o '"type":"tool_use"' "$log" | wc -l | tr -d ' ')
      last=$(grep -o '"type":"tool_use","id":"[^"]*","name":"[^"]*"' "$log" | grep -v SubagentHandback | tail -1 | sed 's/.*"name":"//;s/"//')
      if [ "$(jq -r .finished "$meta")" = true ]; then
        mark="✓"; extra="done"
      else
        mark="⏳"; extra="$((now - $(mtime "$log")))s ago"
      fi
      printf '  %s %-16s %-34.34s %3s calls  %-8s %s\n' "$mark" "$type" "$desc" "$calls" "${last:--}" "$extra"
    done
  done
}

if [ "${1:-}" = --once ]; then render; exit 0; fi
while true; do out=$(render); clear; echo "$out"; sleep 2; done
