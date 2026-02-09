#!/bin/bash
# Wrapper script for openclaw-gen CLI
# This script uses tsx to run the TypeScript CLI

SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
export NODE_PATH="$SCRIPT_DIR/node_modules"

# Change to the project root directory where templates/ is located
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"
exec npx tsx bin/cli.ts "$@"
