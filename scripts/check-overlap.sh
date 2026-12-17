#!/usr/bin/env bash
# Do two tasks in flight plan to change the same file? Compares the "Planned changes" of this spec with the
# specs of the other worktrees (decisions/0013). Code, not judgement: same path or not.
# Information for the human at checkpoint 1, never a gate (decisions/0015): a shared file is usually a
# trivial merge. Usage: scripts/check-overlap.sh specs/<slug>.md      Exit 0 = report, 2 = bad input.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
mine="${1:-}"; [ -f "$mine" ] || { echo "REFUSED: give the spec path."; exit 2; }

planned() { awk '/^## Planned changes/{h=1;next} h&&/^```/{n++; if(n==2)exit; next} h&&n==1{print $1}' "$1" | grep '/' | sort -u || true; }
mine_paths=$(planned "$mine")
here=$PWD; found=0
while read -r key val; do
  case "$key" in
    worktree) wt="$val"; branch="" ;;
    branch)   branch="${val#refs/heads/}"
              [ "$wt" = "$here" ] && continue
              for s in "$wt"/specs/*.md; do
                [ -f "$s" ] || continue
                grep -q "^- Branch: \`$branch\`" "$s" || continue
                while read -r p; do
                  [ -n "$p" ] || continue
                  echo "OVERLAP $p with ${s#"$wt"/} ($branch)"; found=1
                done < <(comm -12 <(echo "$mine_paths") <(planned "$s"))
              done ;;
  esac
done < <(git worktree list --porcelain)
[ "$found" = 1 ] || echo "NO OVERLAP"
