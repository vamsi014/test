# Stickybit — Build verification & deployment (other machines)

## 1. Verify a local dev build (quick check)

After building, these files should exist:

| Artifact         | Path                                    |
| ---------------- | --------------------------------------- |
| Extension bundle | `extensions/vscode/out/extension.js`    |
| Webview UI       | `extensions/vscode/gui/assets/index.js` |

```bash
ls -la extensions/vscode/out/extension.js extensions/vscode/gui/assets/index.js
```

---

## 2. Production `.vsix` for another **Linux** system (same OS/arch as build host)

**Requirements:** Node **20+**, npm, enough RAM for `gui` build (use `NODE_OPTIONS=--max-old-space-size=8192` if Vite OOMs).

From the repo root:

```bash
# 1) GUI
cd gui && npm ci && npm run build && cd ..

# 2) Extension prepackage + package (bundles native bits for *current* OS)
cd extensions/vscode
npm ci
npm run prepackage
npm run package
```

The VSIX is written under:

`extensions/vscode/build/stickybit-<version>.vsix`

(Exact name matches `version` in `extensions/vscode/package.json`.)

**Install on the other Linux machine**

1. Copy the `.vsix` file over (USB, internal share, etc.).
2. **VS Code / Cursor:** `Extensions` → `…` menu → **Install from VSIX…** → pick the file.
3. Reload when prompted.

---

## 3. Deployment package for **Windows** — can we use the **same** file as Linux?

**Short answer: no** — not if that file was built on Linux for Linux. This extension ships **native modules** (e.g. SQLite, LanceDB, ONNX, ripgrep) that are **OS- and architecture-specific**. A VSIX produced on Linux contains Linux binaries; Windows needs a build whose `prepackage` step pulled **Windows** (`win32-x64`) artifacts.

**What to do**

- **Option A (recommended):** Build the `.vsix` **on Windows** (same steps as §2, from the repo, Node 20+).
- **Option B:** On a CI or dev machine, run the repo’s **per-target** packaging (see `extensions/vscode/scripts/package-all.js` and `prepackage-cross-platform.js`) so you get **one `.vsix` per platform** (e.g. `win32-x64`, `linux-x64`). Distribute the **Windows** VSIX to Windows users and the **Linux** VSIX to Linux users.

**Install on Windows**

Same as Linux: **Install from VSIX…** in VS Code or Cursor. The installer does not care about the host OS _as long as the VSIX contents match Windows_.

---

## 4. What to copy to “the other system”

Minimum for offline install:

- `stickybit-<version>.vsix` built for **that** OS/arch.

Optional (for team docs you may already have):

- OAuth / `continue.stickybitGoogleClientId` (and secret if used) — see your existing `DEPLOYMENT_README.md` / admin guides.

---

## 5. Cursor vs VS Code

Both support **Install from VSIX**. Use the `.vsix` built for the **user’s OS**, not “Cursor-only” vs “VS Code-only” variants unless you maintain separate builds for other reasons.

---

## 6. Version bump

Before shipping, bump `"version"` in `extensions/vscode/package.json` so each team drop is identifiable.
