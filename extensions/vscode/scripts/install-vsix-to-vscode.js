#!/usr/bin/env node
/**
 * Installs the most recently built .vsix from extensions/vscode/build/ into
 * normal VS Code (or Cursor) using the CLI, so you don't need F5 / Extension
 * Development Host to test packaged builds.
 *
 * Prerequisites:
 *   - "code" or "cursor" on PATH (VS Code: Command Palette →
 *     "Shell Command: Install 'code' command in PATH")
 *   - Or set VSCODE_CLI to the full path of the binary
 *
 * Usage:
 *   cd extensions/vscode && npm run prepackage && npm run package && npm run install-vsix
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const buildDir = path.join(__dirname, "..", "build");

function findLatestVsix() {
  if (!fs.existsSync(buildDir)) {
    console.error(
      `Missing ${buildDir}\n` +
        "Build a VSIX first:\n" +
        "  cd extensions/vscode && npm run prepackage && npm run package\n",
    );
    process.exit(1);
  }
  const files = fs
    .readdirSync(buildDir)
    .filter((f) => f.endsWith(".vsix"))
    .map((f) => {
      const full = path.join(buildDir, f);
      return { full, mtime: fs.statSync(full).mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);
  if (!files.length) {
    console.error(
      `No .vsix files in ${buildDir}\n` +
        "Run: npm run prepackage && npm run package\n",
    );
    process.exit(1);
  }
  return files[0].full;
}

function findCli() {
  const candidates = [];
  if (process.env.VSCODE_CLI) {
    candidates.push(process.env.VSCODE_CLI);
  }
  candidates.push("code", "cursor");
  for (const c of candidates) {
    try {
      execSync(`${c} --version`, { stdio: "ignore", shell: true });
      return c;
    } catch {
      /* next */
    }
  }
  console.error(
    "Could not run VS Code or Cursor CLI.\n" +
      "- Install VS Code's shell command: Command Palette → " +
      "\"Shell Command: Install 'code' command in PATH\"\n" +
      "- Or set VSCODE_CLI to the full path of the code/cursor binary\n",
  );
  process.exit(1);
}

const vsix = findLatestVsix();
const cli = findCli();

console.log(`Installing:\n  ${vsix}\nUsing CLI: ${cli}\n`);

try {
  execSync(`${cli} --install-extension "${vsix}" --force`, {
    stdio: "inherit",
    shell: true,
  });
} catch {
  process.exit(1);
}

console.log("\nDone. Reload VS Code if prompted (Developer: Reload Window).");
