# Stickybit Setup Guide

## Overview

Stickybit is SN15's internal AI coding assistant, built on Continue. This guide will help you install and configure Stickybit on your development machine.

---

## Prerequisites

- **VS Code** installed (version 1.70.0 or higher)
- **Google Account** with `@sn15.ai` email domain
- **Internet connection** for OAuth authentication
- **Administrator/sudo access** (if installing via command line)

---

## Installation Steps

### Option 1: Install via Command Line (Recommended)

1. **Download the extension file**

   - Get `stickybit-1.3.39.vsix` from your team administrator
   - Save it to a known location (e.g., `~/Downloads/`)

2. **Install using VS Code CLI**

   ```bash
   code --install-extension ~/Downloads/stickybit-1.3.39.vsix
   ```

3. **Restart VS Code**
   ```bash
   # Close all VS Code windows, then reopen
   code
   ```

### Option 2: Install via VS Code UI

1. **Open VS Code**

2. **Go to Extensions**

   - Click the Extensions icon in the sidebar (or press `Ctrl+Shift+X`)

3. **Install from VSIX**

   - Click the "..." menu (top-right of Extensions panel)
   - Select "Install from VSIX..."
   - Navigate to `stickybit-1.3.39.vsix`
   - Click "Install"

4. **Restart VS Code** when prompted

---

## Configuration

### Step 1: Open VS Code Settings

- Press `Ctrl+,` (or `Cmd+,` on Mac)
- Or go to **File → Preferences → Settings**

### Step 2: Search for "Stickybit"

Type "Stickybit" in the search bar to see all Stickybit-related settings.

### Step 3: Configure OAuth Settings

You'll need OAuth credentials from your team administrator. Configure these settings:

#### Required Settings:

1. **`Stickybit: Google Client Id`**

   - Get this from your administrator
   - Example: `123456789-abcdefg.apps.googleusercontent.com`
   - Paste the full Client ID

2. **`Stickybit: Google Client Secret`**
   - Get this from your administrator
   - Example: `GOCSPX-abc123xyz789`
   - Paste the full Client Secret

#### Default Settings (Usually Don't Need to Change):

3. **`Stickybit: Require Google Sign In`**

   - ✅ **Enabled by default** (keep this checked)
   - Only disable for local development without OAuth

4. **`Stickybit: Google OAuth Port`**
   - **Default: 8765**
   - Only change if this port conflicts with other services

### Step 4: Apply Settings

Settings are saved automatically. Reload VS Code if needed:

- Press `Ctrl+Shift+P` → Type "Reload Window" → Press Enter

---

## First Time Setup

### 1. Open Stickybit Sidebar

Click the Stickybit icon in the VS Code Activity Bar (left sidebar)

### 2. Sign In with Google

When you first open Stickybit, you'll see a sign-in screen:

1. Click **"Sign in with Google"**
2. Your default browser will open
3. Sign in with your `@sn15.ai` Google account
4. Grant permissions when prompted
5. You'll see "Authentication successful!" in the browser
6. Return to VS Code - you should now see the Stickybit chat interface

### 3. Verify Installation

You should see:

- ✅ Stickybit branding and logo
- ✅ Your email displayed (e.g., `developer@sn15.ai`)
- ✅ Chat interface ready to use

---

## Using Stickybit

### Quick Commands

- **Open Chat**: `Ctrl+L` (or `Cmd+L` on Mac)
- **Add to Chat without clearing**: `Ctrl+Shift+L`
- **Edit Code**: `Ctrl+I` (or `Cmd+I` on Mac)
- **Debug Terminal**: `Ctrl+Shift+R`

### Features

- AI-powered code assistance
- Context-aware suggestions
- Code editing and refactoring
- Terminal debugging
- Codebase indexing

---

## Troubleshooting

### Issue: "Sign in failed" or OAuth Error

**Solution:**

1. Check that OAuth credentials are correctly configured in settings
2. Verify your email ends with `@sn15.ai`
3. Make sure port 8765 is not blocked by firewall
4. Try clearing sign-in: Command Palette → "Stickybit: Clear Stickybit Google Sign-In"

### Issue: Extension Not Showing Up

**Solution:**

1. Check if extension is installed: Extensions panel → Search "Stickybit"
2. Look for "SN15.stickybit" in the installed extensions list
3. Reload VS Code window: `Ctrl+Shift+P` → "Reload Window"
4. If still missing, try reinstalling the `.vsix` file

### Issue: OAuth Redirect Page Won't Load

**Solution:**

1. Check firewall settings - allow connections on port 8765
2. Verify `Stickybit: Google OAuth Port` matches your OAuth configuration
3. Contact your administrator to verify the redirect URI is registered:
   ```
   http://127.0.0.1:8765/oauth2callback
   ```

### Issue: "Email domain not authorized"

**Solution:**

- You must sign in with an `@sn15.ai` email address
- Personal Gmail accounts are not authorized
- Contact your administrator if you need access

### Issue: Extension Conflicts with Original Continue

**Solution:**

- Stickybit uses a different extension ID (`SN15.stickybit` vs `Continue.continue`)
- Both can coexist, but it's recommended to disable/uninstall Continue to avoid confusion
- Go to Extensions → Find "Continue" → Disable or Uninstall

---

## Command Palette Commands

Access via `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac):

- **Stickybit: Sign in with Google (SN15)** - Manually trigger sign-in
- **Stickybit: Clear Stickybit Google Sign-In** - Sign out and clear credentials
- **Stickybit: Open Settings** - Quick access to settings
- **Stickybit: New Session** - Start a new chat session
- **Stickybit: View History** - View chat history
- **Stickybit: View Logs** - View extension logs for debugging

---

## Security Notes

- **Never share** your OAuth Client Secret publicly
- Stickybit only allows `@sn15.ai` email addresses
- OAuth tokens are stored locally in your VS Code settings
- To sign out: Use "Clear Stickybit Google Sign-In" command

---

## Getting Help

### For Technical Issues:

- Check the logs: Command Palette → "Stickybit: View Logs"
- Contact your team administrator
- Report issues at: https://github.com/sn15ai/stickybit/issues

### For Access Issues:

- Verify your `@sn15.ai` Google account is active
- Contact your administrator for OAuth credentials

---

## Administrator Information

### OAuth Configuration (For Admins Only)

If you're setting up OAuth for your team:

1. **Google Cloud Console Setup**

   - Go to https://console.cloud.google.com
   - Create a new OAuth 2.0 Client (Desktop Application)
   - Add Authorized Redirect URI: `http://127.0.0.1:8765/oauth2callback`
   - Note down Client ID and Client Secret

2. **Distribution**
   - Distribute `stickybit-1.3.39.vsix` to team members
   - Share OAuth Client ID and Client Secret securely
   - Ensure team members have `@sn15.ai` email accounts

---

## Version Information

- **Extension Name**: Stickybit
- **Version**: 1.3.39
- **Publisher**: SN15
- **Based on**: Continue (forked for SN15 internal use)
- **License**: Apache-2.0

---

## Quick Start Checklist

- [ ] VS Code installed (v1.70.0+)
- [ ] Downloaded `stickybit-1.3.39.vsix`
- [ ] Installed extension (via CLI or UI)
- [ ] Restarted VS Code
- [ ] Configured OAuth Client ID in settings
- [ ] Configured OAuth Client Secret in settings
- [ ] Opened Stickybit sidebar
- [ ] Signed in with `@sn15.ai` Google account
- [ ] Verified authentication successful
- [ ] Ready to code! 🚀

---

**Need Help?** Contact your team administrator or support@sn15.ai
