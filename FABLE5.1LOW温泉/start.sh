#!/usr/bin/env sh
# One-click local server for THE AQUIFER LUNG. Serves dist/ (build first if missing).
cd "$(dirname "$0")"
if [ ! -f dist/index.html ]; then
  echo "dist/index.html not found — building..."
  npm install && npm run build || { echo "Build failed"; exit 1; }
fi
echo "Open http://localhost:8000 in a desktop browser (WebGL 2 required)."
if command -v python3 >/dev/null 2>&1; then
  (cd dist && python3 -m http.server 8000)
elif command -v python >/dev/null 2>&1; then
  (cd dist && python -m http.server 8000)
else
  npx --yes serve -l 8000 dist
fi
