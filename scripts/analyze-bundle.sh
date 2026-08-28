#!/usr/bin/env bash
# Bundle Analysis Script for ZabanYar
# Usage: ./scripts/analyze-bundle.sh
#
# Analyzes the Next.js production bundle to identify large chunks and
# optimization opportunities. Requires a production build to exist.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "🔍 ZabanYar Bundle Analyzer"
echo "============================"
echo ""

# Check if build output exists
if [ ! -d ".next" ]; then
  echo "📦 No .next build directory found. Running production build first..."
  echo ""
  ANALYZE=true npx next build
fi

# Run the bundle analyzer
echo "📊 Analyzing bundle sizes..."
echo ""

ANALYZE=true npx @next/bundle-analyzer

echo ""
echo "✅ Analysis complete."
echo "   A treemap visualization should have opened in your browser."