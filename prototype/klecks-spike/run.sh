#!/usr/bin/env bash
# PROTOTYPE, throwaway. Builds pinned Klecks with the spike patch and serves the host page.
# Usage: prototype/klecks-spike/run.sh   then open http://localhost:8765/spike/
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PIN=b86ba7d0edb2c48ad21ca58aae4775fccf329632
K="${KLECKS_DIR:-$HOME/.cache/silhoumetry-klecks-spike/klecks}"

if [ ! -d "$K/.git" ]; then
  git clone https://github.com/bitbof/klecks.git "$K"
fi
cd "$K"
git checkout -q -- . && git checkout -q "$PIN"
git apply "$HERE/klecks.patch"
[ -d node_modules ] || npm ci --no-audit --no-fund
npm run -s lang:build >/dev/null
npm run -s icon:build >/dev/null
npm run -s build:embed >/dev/null
mkdir -p dist/spike
cp "$HERE/index.html" "$HERE/engine.html" dist/spike/
echo "Serving on http://localhost:8765/spike/"
cd dist && exec python3 -m http.server 8765 --bind 127.0.0.1
