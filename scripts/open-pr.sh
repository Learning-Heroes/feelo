#!/usr/bin/env bash
# Delivery: commit the task's change, push its branch and open the PR. Only a human runs this,
# through the chat hook (decisions/0011). It never merges and never forces.
# Usage: scripts/open-pr.sh [specs/<slug>.md] [base-branch]
set -euo pipefail

# Only these paths go into the commit: whatever else is in the tree is the human's.
PATHS=(app src jest supabase decisions CHANGELOG.md package.json pnpm-lock.yaml)

refuse() { echo "REFUSED: $1"; exit 1; }

branch=$(git branch --show-current)
case "$branch" in main|staging|"") refuse "you are on '${branch:-detached HEAD}': a PR comes from the task's own branch." ;; esac

spec="${1:-}"
base="${2:-}"
base="${base#origin/}"   # the task file says origin/main; here a base is a branch name
if [ -z "$spec" ]; then
  for f in specs/*.md; do
    [ "$f" = specs/TEMPLATE.md ] && continue
    [ -f "$f" ] || continue
    b=$(grep -m1 '^- Branch:' "$f" | grep -o '`[^`]*`' | head -1 | tr -d '`' || true)
    [ "$b" = "$branch" ] && spec="$f" && break
  done
fi

if [ -n "$spec" ]; then
  [ -f "$spec" ] || refuse "$spec does not exist"
  grep -q '^- Status: approved' "$spec" && grep -q '^- Approved-by:' "$spec" \
    || refuse "$spec is not approved with a record (Status: approved and Approved-by)."
fi

if [ -z "$base" ]; then
  if git ls-remote --exit-code --heads origin staging >/dev/null 2>&1; then base=staging; else base=main; fi
fi

# Stage the task's paths (and its spec); nothing else.
existing=()
for p in "${PATHS[@]}"; do [ -e "$p" ] && existing+=("$p"); done
git add -A -- "${existing[@]}"
[ -n "$spec" ] && git add -- "$spec"

if [ -z "$(git diff --cached --name-only)" ] && [ "$(git rev-list --count "origin/$base..HEAD" 2>/dev/null || echo 0)" = 0 ]; then
  refuse "nothing to deliver: no changes in the task's paths and no commits ahead of $base."
fi

if [ -n "$spec" ]; then
  title=$(head -1 "$spec" | sed -E 's/^#[[:space:]]*Spec[[:space:]]*[—-][[:space:]]*//')
else
  title=$(echo "${branch#*/}" | tr '-' ' ')
fi
type=${branch%%/*}
case "$type" in feat|fix|chore|docs|refactor) ;; *) type=chore ;; esac
subject="$type: $title"

if [ -n "$(git diff --cached --name-only)" ]; then
  git commit -q -m "$subject" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
fi
files=$(git diff --name-only "origin/$base...HEAD" 2>/dev/null | wc -l | tr -d ' ') || files=?

git push -q -u origin "$branch"

# A PR already open for this branch (a round after review or CI): the push above is the update.
if url=$(gh pr view "$branch" --json url,state -q 'select(.state == "OPEN") | .url' 2>/dev/null) && [ -n "$url" ]; then
  echo "UPDATED: $url (pushed $branch)"; exit 0
fi

body=$(mktemp)
{
  if [ -n "$spec" ] && grep -q '^- Approved-by: auto' "$spec"; then
    echo "> ⚠️ **Spec aprobada automáticamente** (interruptor de sesión, decisions/0021): ninguna persona la leyó antes del código. Revísala con este PR."
    echo
  fi
  echo "## Tarea y spec"
  echo
  if [ -n "$spec" ]; then
    echo "- Tarea: $(grep -m1 '^- Task:' "$spec" | sed -E 's/^- Task:[[:space:]]*//')"
    echo "- Spec: \`$spec\`"
  else
    echo "- Tarea: sin spec (menos de 3 SP)"
  fi
  echo
  echo "## Qué hace este PR"
  echo
  if [ -n "$spec" ]; then
    awk '/^\*\*In:\*\*/{f=1} /^\*\*Out:\*\*/{f=0} f' "$spec"
  else
    echo "$title"
  fi
  echo
  if [ -n "$spec" ]; then
    echo "## Criterios de aceptación"
    echo
    awk '/^## Acceptance criteria/{f=1;next} /^## /{f=0} f' "$spec" | sed '/./,$!d'
    echo
  fi
  echo "## Cómo se ha probado"
  echo
  echo "\`pnpm test\` · \`pnpm lint\` · \`pnpm typecheck\`. Revisado antes de esta PR por feelo-tester y feelo-reviewer."
  echo
  awk '/^## Definition of Done/{f=1} f' .github/pull_request_template.md 2>/dev/null || true
} > "$body"

url=$(gh pr create --base "$base" --head "$branch" --title "$subject" --body-file "$body") \
  || { echo "FAILED: pushed '$branch' but gh could not open the PR."; exit 1; }
echo "OPENED: $url (base $base, $files files, commit '$subject')"
