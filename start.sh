#!/bin/bash
# Automatically load Homebrew Node/NPM into PATH
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo ">> Starting ScaleX Project Master..."
node server/index.js
