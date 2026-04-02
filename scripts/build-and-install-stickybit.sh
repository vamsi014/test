#!/usr/bin/env bash
# Full Stickybit VSIX build + install into normal VS Code. Uses nvm Node 20 when available.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT/extensions/vscode"

# nvm refuses to load if npm's global prefix was set by a system Node install
unset npm_config_prefix

if [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  # shellcheck source=/dev/null
  . "$HOME/.nvm/nvm.sh"
  if [[ -f "$ROOT/extensions/vscode/.nvmrc" ]]; then
    nvm install
    nvm use
  else
    nvm use 20 2>/dev/null || nvm install 20 && nvm use 20
  fi
fi

NODE_MAJOR="$(node -p "parseInt(process.versions.node.split('.')[0], 10)" 2>/dev/null || echo 0)"
if [ "${NODE_MAJOR:-0}" -lt 20 ]; then
  echo "Node 20+ required (current: $(node -v 2>/dev/null || echo unknown)). Install nvm and run: nvm install 20" >&2
  exit 1
fi

exec npm run package-and-install
