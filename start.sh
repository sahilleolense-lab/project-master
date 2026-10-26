#!/bin/bash
# Automatically load Homebrew Node/NPM into PATH
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo ">> Starting ScaleX Project Master..."
echo ">> Opening http://localhost:3000..."
(sleep 1.2 && open "http://localhost:3000" 2>/dev/null || true) &
node server/index.js
