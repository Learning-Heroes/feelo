#!/usr/bin/env bash
# Self-check: a fake session with one running and one finished agent shows both.
set -euo pipefail
here=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cd "$tmp" && git init -q . && git commit -q --allow-empty -m init
tmp=$(pwd -P)   # macOS: /var is a symlink to /private/var
d="$tmp/proj/$(echo "$tmp" | tr '/.' '--')/s1/subagents"; mkdir -p "$d"
echo '{"agentType":"feelo-spec","description":"Write the spec","finished":true}' > "$d/agent-a.meta.json"
echo '{"agentType":"feelo-worker","description":"Round 1","finished":false}' > "$d/agent-b.meta.json"
echo '{"message":{"content":[{"type":"tool_use","id":"t1","name":"Read","input":{}}]}}' > "$d/agent-a.jsonl"
echo '{"message":{"content":[{"type":"tool_use","id":"t2","name":"Edit","input":{}}]}}' > "$d/agent-b.jsonl"
out=$(CLAUDE_PROJECTS="$tmp/proj" bash "$here/scripts/factory-watch.sh" --once)
echo "$out" | grep -q '✓ feelo-spec .*Read' || { echo "FAIL: finished agent missing: $out"; exit 1; }
echo "$out" | grep -q '⏳ feelo-worker .*Edit' || { echo "FAIL: running agent missing: $out"; exit 1; }
echo "factory-watch: ok"
