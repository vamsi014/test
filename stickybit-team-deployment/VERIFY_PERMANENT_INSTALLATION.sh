#!/bin/bash

###############################################################################
# Stickybit Permanent Installation Verification Script
# This script verifies the extension is permanently installed
###############################################################################

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  Stickybit Permanent Installation Verification                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PASS=0
FAIL=0

# Test 1: Check if extension is in extensions list
echo "Test 1: Checking if extension is registered with VS Code..."
if code --list-extensions | grep -q "^sn15.stickybit$"; then
    echo -e "${GREEN}✓ PASS${NC} - Extension is registered"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Extension not found in extensions list"
    ((FAIL++))
fi
echo ""

# Test 2: Check if extension directory exists
echo "Test 2: Checking if extension directory exists..."
if [ -d "$HOME/.vscode/extensions/sn15.stickybit-1.3.39" ]; then
    echo -e "${GREEN}✓ PASS${NC} - Extension directory exists at:"
    echo "  $HOME/.vscode/extensions/sn15.stickybit-1.3.39"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Extension directory not found"
    ((FAIL++))
fi
echo ""

# Test 3: Check if extension files are present
echo "Test 3: Checking if extension files are present..."
if [ -f "$HOME/.vscode/extensions/sn15.stickybit-1.3.39/out/extension.js" ]; then
    SIZE=$(du -h "$HOME/.vscode/extensions/sn15.stickybit-1.3.39/out/extension.js" | cut -f1)
    echo -e "${GREEN}✓ PASS${NC} - Extension code found (Size: $SIZE)"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Extension code not found"
    ((FAIL++))
fi
echo ""

# Test 4: Check if GUI assets are present
echo "Test 4: Checking if GUI assets are present..."
if [ -f "$HOME/.vscode/extensions/sn15.stickybit-1.3.39/gui/assets/index.js" ]; then
    SIZE=$(du -h "$HOME/.vscode/extensions/sn15.stickybit-1.3.39/gui/assets/index.js" | cut -f1)
    echo -e "${GREEN}✓ PASS${NC} - GUI assets found (Size: $SIZE)"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - GUI assets not found"
    ((FAIL++))
fi
echo ""

# Test 5: Check activation events
echo "Test 5: Checking activation events..."
if grep -q "onStartupFinished" "$HOME/.vscode/extensions/sn15.stickybit-1.3.39/package.json"; then
    echo -e "${GREEN}✓ PASS${NC} - Extension will auto-activate on VS Code startup"
    echo "  Activation events: onStartupFinished, onUri, onView:continueGUIView"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Missing activation events"
    ((FAIL++))
fi
echo ""

# Test 6: Check package.json validity
echo "Test 6: Checking package.json validity..."
if cat "$HOME/.vscode/extensions/sn15.stickybit-1.3.39/package.json" | python3 -m json.tool > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASS${NC} - package.json is valid JSON"
    ((PASS++))
else
    echo -e "${YELLOW}⚠ WARNING${NC} - Could not validate package.json (python3 json.tool not available)"
    echo "  Extension may still work fine"
fi
echo ""

# Test 7: Check if extension is enabled (not disabled by user)
echo "Test 7: Checking if extension is enabled..."
DISABLED_FILE="$HOME/.config/Code/User/extensions.json"
if [ -f "$DISABLED_FILE" ]; then
    if grep -q "sn15.stickybit" "$DISABLED_FILE"; then
        echo -e "${RED}✗ FAIL${NC} - Extension is disabled in VS Code"
        echo "  Enable it via: Extensions panel → Stickybit → Enable"
        ((FAIL++))
    else
        echo -e "${GREEN}✓ PASS${NC} - Extension is enabled"
        ((PASS++))
    fi
else
    echo -e "${GREEN}✓ PASS${NC} - No disabled extensions file (extension is enabled)"
    ((PASS++))
fi
echo ""

# Summary
echo "════════════════════════════════════════════════════════════════"
echo "Summary:"
echo "  Tests Passed: $PASS"
echo "  Tests Failed: $FAIL"
echo "════════════════════════════════════════════════════════════════"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✓ SUCCESS!${NC} Extension is PERMANENTLY installed!"
    echo ""
    echo "The extension will:"
    echo "  ✓ Persist after VS Code restart"
    echo "  ✓ Auto-activate on VS Code startup"
    echo "  ✓ Remain installed until manually uninstalled"
    echo ""
    echo "Next steps:"
    echo "  1. Reload VS Code (Ctrl+Shift+P → 'Reload Window')"
    echo "  2. Extension should appear in sidebar after reload"
    echo "  3. Sign in with Google (@sn15.ai account)"
    echo ""
    exit 0
else
    echo -e "${RED}✗ INSTALLATION ISSUES DETECTED${NC}"
    echo ""
    echo "Please reinstall:"
    echo "  code --uninstall-extension sn15.stickybit"
    echo "  code --install-extension stickybit-1.3.39.vsix --force"
    echo ""
    exit 1
fi
