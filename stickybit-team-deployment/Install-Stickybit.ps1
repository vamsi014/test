# Stickybit Installation Script (Windows PowerShell)
# Version: 1.3.39
# Date: March 30, 2026

[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

# Configuration
$VsixFile = "stickybit-1.3.39.vsix"
$ExtensionId = "sn15.stickybit"

# ASCII Header
Write-Host ""
Write-Host "╔══════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   Stickybit Installation Script         ║" -ForegroundColor Cyan
Write-Host "║   Version 1.3.39                         ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check VS Code installation
Write-Host "[1/5] Checking for VS Code installation..." -ForegroundColor Yellow
$codePath = Get-Command code -ErrorAction SilentlyContinue

if (-not $codePath) {
    Write-Host "✗ ERROR: VS Code is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install VS Code from: https://code.visualstudio.com" -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ VS Code found" -ForegroundColor Green
Write-Host ""

# Check VSIX file
Write-Host "[2/5] Checking for extension package..." -ForegroundColor Yellow
if (-not (Test-Path $VsixFile)) {
    Write-Host "✗ ERROR: $VsixFile not found in current directory" -ForegroundColor Red
    Write-Host "Please ensure the VSIX file is in the same directory as this script" -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ Extension package found" -ForegroundColor Green
Write-Host ""

# Check existing installation
Write-Host "[3/5] Checking for existing installation..." -ForegroundColor Yellow
$installedExtensions = & code --list-extensions

if ($installedExtensions -contains $ExtensionId) {
    Write-Host "⚠ Stickybit is already installed" -ForegroundColor Yellow
    $response = Read-Host "Do you want to reinstall/upgrade? (y/n)"

    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Installation cancelled" -ForegroundColor Yellow
        exit 0
    }

    Write-Host "Uninstalling existing version..." -ForegroundColor Yellow
    & code --uninstall-extension $ExtensionId | Out-Null
} else {
    Write-Host "✓ No existing installation found" -ForegroundColor Green
}
Write-Host ""

# Install extension
Write-Host "[4/5] Installing Stickybit extension..." -ForegroundColor Yellow
try {
    & code --install-extension $VsixFile --force
    Write-Host "✓ Extension installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "✗ ERROR: Installation failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Verify installation
Write-Host "[5/5] Verifying installation..." -ForegroundColor Yellow
$installedExtensions = & code --list-extensions

if ($installedExtensions -contains $ExtensionId) {
    Write-Host "✓ Installation verified" -ForegroundColor Green
} else {
    Write-Host "✗ WARNING: Extension not found after installation" -ForegroundColor Red
    Write-Host "Try manually installing via VS Code UI" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Success message
Write-Host "╔══════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  ✓ Stickybit Installed Successfully!    ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. " -NoNewline
Write-Host "Restart VS Code" -ForegroundColor Yellow
Write-Host "     Command: code --reuse-window"
Write-Host ""
Write-Host "  2. " -NoNewline
Write-Host "Configure OAuth Settings" -ForegroundColor Yellow
Write-Host "     Open: Settings (Ctrl+,) → Search 'Stickybit'"
Write-Host "     Set: Google Client ID and Client Secret"
Write-Host "     (Get credentials from your administrator)"
Write-Host ""
Write-Host "  3. " -NoNewline
Write-Host "Sign in with Google" -ForegroundColor Yellow
Write-Host "     Click Stickybit icon in sidebar → Sign in with @sn15.ai"
Write-Host ""
Write-Host "  4. " -NoNewline
Write-Host "Read the Docs" -ForegroundColor Yellow
Write-Host "     See: INSTALLATION_GUIDE.md for detailed instructions"
Write-Host ""
Write-Host "Happy coding with Stickybit! 🚀" -ForegroundColor Green
