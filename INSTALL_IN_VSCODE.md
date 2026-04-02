# Install Stickybit with New Features in Main VS Code

Since Node.js v12 can't build the .vsix, here's how to load it directly:

## Method 1: Load as Development Extension (Easiest)

1. **Open VS Code**
2. **Go to Extensions** (Cmd+Shift+X)
3. **Click "..." (three dots) → "Install from VSIX..."**
4. **Select:** `/home/vamsi/Downloads/continue/extensions/vscode/`
   - OR just open that folder in VS Code
5. **Press F5** - this loads it in your current VS Code!

## Method 2: Symlink (Permanent)

```bash
# Remove old Stickybit if installed
code --uninstall-extension SN15.stickybit

# Create symlink to development version
ln -s /home/vamsi/Downloads/continue/extensions/vscode ~/.vscode/extensions/stickybit-dev

# Reload VS Code
# Cmd+Shift+P → "Developer: Reload Window"
```

## Method 3: Copy Source Files

```bash
# Copy extension to VS Code extensions folder
cp -r /home/vamsi/Downloads/continue/extensions/vscode ~/.vscode/extensions/stickybit-1.3.39

# Reload VS Code
```

## To package and install into normal VS Code (recommended)

Requires Node.js **20+** (see `engines` in `extensions/vscode/package.json`). Your system `node` may be older (e.g. 12.x); use **nvm** so the build uses Node 20:

```bash
cd extensions/vscode
nvm install   # reads .nvmrc (20)
nvm use
npm run package-and-install
```

That runs `prepackage` (bundles GUI + native bits), builds the `.vsix`, then installs it with the `code` CLI (`--force` upgrades an existing Stickybit). Ensure the `code` command is on your PATH (VS Code: Command Palette → **Shell Command: Install 'code' command in PATH**). For Cursor, set `VSCODE_CLI=cursor` or edit the install script’s preference order.

To only install the latest build without rebuilding:

```bash
cd extensions/vscode
npm run install-vsix
```

## To package only (Node.js 14+)

```bash
cd extensions/vscode
npm run prepackage
npm run package
# VSIX appears under extensions/vscode/build/
code --install-extension build/SN15.stickybit-*.vsix --force
```

## Quick Test Right Now

Just open VS Code and press F5 with the continue folder open!
