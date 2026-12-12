#!/usr/bin/env bash
# all Rackr tests
set -e
cd "$(dirname "$0")/.."
for f in src/*.js popup/*.js lib/visa.js; do node --check "$f"; done
node tests/parse.test.js
node tests/core.test.js
python3 tests/filler.test.py
