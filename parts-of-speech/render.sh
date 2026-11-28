#!/bin/bash
# Renders all 3 videos to ./out. Set BROWSER=/path/to/chrome if Remotion can't download its own.
mkdir -p out
EXTRA=()
[ -n "$BROWSER" ] && EXTRA=(--browser-executable "$BROWSER")
for id in OneWordThreeJobs NounOrVerb EightParts; do
  bunx remotion render src/index.ts $id out/$id.mp4 "${EXTRA[@]}" || npx remotion render src/index.ts $id out/$id.mp4 "${EXTRA[@]}"
done
