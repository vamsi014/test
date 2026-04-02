#!/bin/bash

###############################################################################
# Stickybit Installation Script (Linux/macOS)
# Version: 1.3.39
# Date: March 30, 2026
###############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
VSIX_FILE="stickybit-1.3.39.vsix"
EXTENSION_ID="sn15.stickybit"

echo -e "${BLUE}╔══════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Stickybit Installation Script         ║${NC}"
echo -e "${BLUE}║   Version 1.3.39                         ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════╝${NC}"
echo ""

# Check if VS Code is installed
echo -e "${YELLOW}[1/5]${NC} Checking for VS Code installation..."
if ! command -v code &> /dev/null; then
    echo -e "${RED}✗ ERROR: VS Code is not installed or not in PATH${NC}"
    echo -e "${YELLOW}Please install VS Code from: https://code.visualstudio.com${NC}"
    exit 1
fi
echo -e "${GREEN}✓ VS Code found${NC}"
echo ""

# Check if VSIX file exists
echo -e "${YELLOW}[2/5]${NC} Checking for extension package..."
if [ ! -f "$VSIX_FILE" ]; then
    echo -e "${RED}✗ ERROR: $VSIX_FILE not found in current directory${NC}"
    echo -e "${YELLOW}Please ensure the VSIX file is in the same directory as this script${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Extension package found${NC}"
echo ""

# Check if extension is already installed
echo -e "${YELLOW}[3/5]${NC} Checking for existing installation..."
if code --list-extensions | grep -q "^${EXTENSION_ID}$"; then
    echo -e "${YELLOW}⚠ Stickybit is already installed${NC}"
    read -p "Do you want to reinstall/upgrade? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}Installation cancelled${NC}"
        exit 0
    fi
    echo -e "${YELLOW}Uninstalling existing version...${NC}"
    code --uninstall-extension "$EXTENSION_ID" > /dev/null 2>&1 || true
else
    echo -e "${GREEN}✓ No existing installation found${NC}"
fi
echo ""

# Install extension
echo -e "${YELLOW}[4/5]${NC} Installing Stickybit extension..."
if code --install-extension "$VSIX_FILE" --force; then
    echo -e "${GREEN}✓ Extension installed successfully!${NC}"
else
    echo -e "${RED}✗ ERROR: Installation failed${NC}"
    exit 1
fi
echo ""

# Verify installation
echo -e "${YELLOW}[5/5]${NC} Verifying installation..."
if code --list-extensions | grep -q "^${EXTENSION_ID}$"; then
    echo -e "${GREEN}✓ Installation verified${NC}"
else
    echo -e "${RED}✗ WARNING: Extension not found after installation${NC}"
    echo -e "${YELLOW}Try manually installing via VS Code UI${NC}"
    exit 1
fi
echo ""

# Success message
echo -e "${GREEN}╔══════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✓ Stickybit Installed Successfully!    ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}Next Steps:${NC}"
echo -e "  1. ${YELLOW}Restart VS Code${NC}"
echo -e "     Command: code --reuse-window"
echo ""
echo -e "  2. ${YELLOW}Configure OAuth Settings${NC}"
echo -e "     Open: Settings (Ctrl+,) → Search 'Stickybit'"
echo -e "     Set: Google Client ID and Client Secret"
echo -e "     (Get credentials from your administrator)"
echo ""
echo -e "  3. ${YELLOW}Sign in with Google${NC}"
echo -e "     Click Stickybit icon in sidebar → Sign in with @sn15.ai"
echo ""
echo -e "  4. ${YELLOW}Read the Docs${NC}"
echo -e "     See: INSTALLATION_GUIDE.md for detailed instructions"
echo ""
echo -e "${GREEN}Happy coding with Stickybit! 🚀${NC}"
