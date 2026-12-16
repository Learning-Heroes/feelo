#!/usr/bin/env bash
# Self-check of the factory's guardrails: the limits exist and are wired. Run: bash scripts/guardrails.test.sh
# It does not prove the model obeys its prompt; it proves the mechanical limits are in place (decisions/0012).
set -euo pipefail
cd "$(dirname "$0")/.."
ok=1
need() { echo "MISSING: $1"; ok=0; }

# 1. Deny rules for what the factory must never do alone.
for rule in 'Read(./.env)' 'Edit(./api/**)' 'Write(./postman/**)' 'Bash(supabase link:*)' 'Bash(supabase functions deploy:*)' \
  'Bash(supabase secrets:*)' 'Bash(*eas submit*)' 'Bash(*eas update*)' 'Bash(git push --force:*)' 'Bash(git push origin main:*)' \
  'Bash(git push origin staging:*)' 'Bash(*db reset*--linked*)'; do
  jq -e --arg r "$rule" '.permissions.deny | index($r)' .claude/settings.json >/dev/null || need "deny rule $rule"
done

# 2. Every hook registered in settings exists and is executable.
for h in $(jq -r '.. | .command? // empty' .claude/settings.json | sed -E 's#.*(\.claude/hooks/[a-z-]+\.sh).*#\1#'); do
  [ -x "$h" ] || need "executable hook $h"
done

# 3. Every agent has an explicit model; every subagent a turn limit (the orchestrator and the coordinator run as the main agent, where it is undocumented).
for a in .claude/agents/feelo-*.md; do
  grep -Eq '^model: (haiku|sonnet|opus|fable)$' "$a" || need "explicit model in $a (not inherit)"
  case "$a" in *orchestrator*|*coordinator*) ;; *) grep -Eq '^maxTurns: [0-9]+$' "$a" || need "maxTurns in $a" ;; esac
done

# 4. Roles that must not write: no Edit/Write in the orchestrator, coordinator, scout, tester and reviewer.
for r in orchestrator coordinator scout tester reviewer; do
  grep -E '^tools:' ".claude/agents/feelo-$r.md" | grep -Eq '(^|[ ,])(Edit|Write|MultiEdit)([ ,]|$)' && need "feelo-$r must not have Edit/Write"
done

# 5. The three-round limit is written where the coordinator (who runs the worker loop) reads it.
grep -q 'Never start a fourth round' .claude/agents/feelo-coordinator.md || need "three-round limit in the coordinator"

# 6. CI runs every gate.
for g in 'pnpm lint' 'pnpm typecheck' 'pnpm test' 'scripts/\*.test.sh' 'check-constraints.sh' 'mutation-gate.sh'; do
  grep -Eq "$g" .github/workflows/ci.yml || need "CI step $g"
done

# 7. The mutation gate has a threshold.
jq -e '.thresholds.break >= 1' stryker.config.json >/dev/null || need "thresholds.break in stryker.config.json"

[ "$ok" = 1 ] && echo "guardrails: ok"
[ "$ok" = 1 ]
