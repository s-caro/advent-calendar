#!/bin/sh
# Stamps a new version in index.html (shown at the bottom of the homepage),
# so phones load fresh files. Run before each commit: sh scripts/bump-version.sh
V=$(TZ=Europe/Rome date +%Y-%m-%d.%H%M)
sed -i.bak -E "s/\?v=[0-9.]+\"/?v=$V\"/g; s/name=\"app-version\" content=\"[^\"]*\"/name=\"app-version\" content=\"$V\"/" public/index.html && rm -f public/index.html.bak
echo "version $V"
