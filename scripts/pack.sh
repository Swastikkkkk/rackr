#!/usr/bin/env bash
node "$(dirname "$0")/build-visa-json.js"
# builds docs/rackr.zip (just the extension) and docs/version.json for the site and the in-popup update check
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(python3 -c "import json;print(json.load(open('manifest.json'))['version'])")
rm -f docs/rackr.zip
zip -qr docs/rackr.zip manifest.json icons fonts lib popup src -x 'src/config.js' -x 'src/config.local.js'
printf '{"version":"%s","download":"https://swastikkkkk.github.io/rackr/rackr.zip"}\n' "$V" > docs/version.json
echo "packed $V ($(du -h docs/rackr.zip | cut -f1))"
