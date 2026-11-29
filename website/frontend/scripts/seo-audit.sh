#!/usr/bin/env bash
# Run the claude-seo (v2.6.3, ~/.claude/skills/seo) technical checks on the local preview and the live host.
#   bash scripts/seo-audit.sh [local-base] [live-base]
# Needs: npm run build && npx vite preview --host 127.0.0.1 --port 4173
# Writes JSON to $SEO_AUDIT_OUT (default: a temp folder), so no results land in the repo.
set -u
LOCAL="${1:-http://127.0.0.1:4173}"
LIVE="${2:-https://xpact.bsharp.se}"
R="$HOME/.claude/skills/seo/scripts/claude-seo"
OUT="${SEO_AUDIT_OUT:-${TMPDIR:-/tmp}/xpact-seo-audit}"
mkdir -p "$OUT"
export CLAUDE_SEO_LOCAL_TARGETS="${LOCAL#http://}"

"$R" run sitemap_discovery.py "$LOCAL/" --json > "$OUT/local-sitemap.json" 2>/dev/null &
"$R" run agent_ux_check.py "$LOCAL/" --json > "$OUT/local-agent-ux.json" 2>/dev/null &
for p in "" validator/ docs/; do
  "$R" run agentic_check.py "$LOCAL/$p" --json > "$OUT/local-agentic-${p%/}.json" 2>/dev/null &
done
"$R" run transport_check.py "$LIVE/" > "$OUT/live-transport.json" 2>/dev/null &
"$R" run sitemap_discovery.py "$LIVE/" --json > "$OUT/live-sitemap.json" 2>/dev/null &
wait
echo "claude-seo results in $OUT:"; ls -1 "$OUT"
