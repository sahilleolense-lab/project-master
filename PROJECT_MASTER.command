#!/bin/bash
# ==============================================================================
# PROJECT MASTER // ScaleX Labs - 1-Click Launch & Browser Opener
# ==============================================================================
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "======================================================================="
echo "  🚀 ScaleX Labs // Project Master - Real-Time Engineering Matrix"
echo "  🌐 Opening http://localhost:3000 in your browser..."
echo "  🇺🇸 Chicago (CST) ⇄ 🇮🇳 Mumbai (IST) Synchronization Active"
echo "======================================================================="

# Open default browser automatically
(sleep 1.2 && open "http://localhost:3000") &

# Start Node server
node server/index.js
