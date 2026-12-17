#!/bin/bash
# Runs the browser tests inside Linux the way GitHub CI does (needs Docker running). Usage: scripts/test-linux.sh [playwright args]
set -e
REPO="$(cd "$(dirname "$0")/.." && pwd)"
docker run --rm --ipc=host -v "$REPO":/src:ro -e SHOW_DRAFTS=1 -e CI=1 node:26-bookworm bash -c "
  set -e
  mkdir /w && cd /src && tar --exclude=./node_modules --exclude=./dist --exclude=./.git --exclude=./notes-review --exclude=./test-results -cf - . | (cd /w && tar xf -)
  cd /w && npm ci --no-audit --no-fund >/tmp/npm.log 2>&1 || { tail -20 /tmp/npm.log; exit 1; }
  npx playwright install --with-deps chromium >/tmp/pw.log 2>&1 || { tail -20 /tmp/pw.log; exit 1; }
  npx playwright test --reporter=line $*
"
