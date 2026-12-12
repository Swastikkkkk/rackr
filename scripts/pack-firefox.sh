#!/usr/bin/env bash
# Firefox build: same code, manifest with a background script and an add-on ID -> docs/rackr-firefox.zip
set -e
cd "$(dirname "$0")/.."
rm -rf /tmp/rackr-ff && mkdir -p /tmp/rackr-ff
cp -r manifest.json icons fonts lib popup src /tmp/rackr-ff/
rm -f /tmp/rackr-ff/src/config.js /tmp/rackr-ff/src/config.local.js
node -e '
const fs=require("fs"),p="/tmp/rackr-ff/manifest.json",m=JSON.parse(fs.readFileSync(p));
m.background={scripts:["src/bg.js"]};
m.browser_specific_settings={gecko:{id:"rackr@swastikdutt.dev",strict_min_version:"128.0",data_collection_permissions:{required:["none"],optional:["technicalAndInteraction"]}}};
fs.writeFileSync(p,JSON.stringify(m,null,2));'
(cd /tmp/rackr-ff && rm -f ../rackr-firefox.zip && zip -qr ../rackr-firefox.zip .)
cp /tmp/rackr-firefox.zip docs/rackr-firefox.zip
echo "docs/rackr-firefox.zip"
