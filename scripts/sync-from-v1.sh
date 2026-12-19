#!/usr/bin/env bash
# Copies the content that the daily routine maintains in the 1.x repo (jhprobas/German-OSD-B1, folder src/)
# into data/, then rebuilds and checks. Usage: scripts/sync-from-v1.sh /path/to/German-OSD-B1
set -euo pipefail
V1="${1:?path to the German-OSD-B1 clone}"
cd "$(dirname "$0")/.."
for f in data.json dict.json ex.json extra.json; do cp "$V1/src/$f" "data/$f"; done
node scripts/build-content.mjs
npx tsc --noEmit
