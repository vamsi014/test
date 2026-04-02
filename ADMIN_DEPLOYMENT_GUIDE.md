# Stickybit - Administrator Deployment Guide

## Quick Reference for IT/DevOps Teams

This guide is for administrators deploying Stickybit across SN15 development teams.

---

## Pre-Deployment Checklist

### 1. Google OAuth Setup

**Create OAuth 2.0 Client (One-time setup):**

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to **APIs & Services → Credentials**
3. Click **"Create Credentials" → "OAuth 2.0 Client ID"**
4. Application Type: **Desktop Application**
5. Name: `Stickybit - SN15 Internal`
6. Add **Authorized Redirect URI**:
   ```
   http://127.0.0.1:8765/oauth2callback
   ```
7. Click **"Create"**
8. Save the **Client ID** and **Client Secret** securely

### 2. Files to Distribute

- **Extension Package**: `stickybit-1.3.39.vsix` (77 MB)
- **Setup Guide**: `STICKYBIT_SETUP_GUIDE.md`
- **OAuth Credentials** (via secure channel - LastPass, 1Password, etc.)

---

## Distribution Methods

### Method 1: Shared Drive (Recommended for Small Teams)

```bash
# Copy to shared network location
cp /home/geetha/continue/extensions/vscode/build/stickybit-1.3.39.vsix \\fileserver\software\stickybit\
cp /home/geetha/continue/STICKYBIT_SETUP_GUIDE.md \\fileserver\software\stickybit\
```

### Method 2: Internal Package Server

If you have an internal npm/artifact repository:

```bash
# Upload to your artifact server
curl -F file=@stickybit-1.3.39.vsix https://artifacts.sn15.ai/upload
```

### Method 3: Email/Slack (For Initial Testing)

- Zip the files (extension + guide)
- Send via secure company communication channel
- Include OAuth credentials separately via password manager

---

## OAuth Credentials Distribution

### Security Best Practices:

1. **Never share credentials in plain text email**
2. **Use a password manager** (LastPass, 1Password, Bitwarden)
3. **Create a shared vault** for the team
4. **Store credentials as**:

   ```
   Name: Stickybit OAuth Client ID
   Value: [YOUR_CLIENT_ID].apps.googleusercontent.com

   Name: Stickybit OAuth Client Secret
   Value: GOCSPX-[YOUR_SECRET]
   ```

### Alternative: Environment-Specific Settings (Advanced)

If using VS Code Settings Sync or company MDM:

Create a settings template file `stickybit-settings.json`:

```json
{
  "continue.stickybitGoogleClientId": "YOUR_CLIENT_ID",
  "continue.stickybitGoogleClientSecret": "YOUR_CLIENT_SECRET",
  "continue.stickybitRequireGoogleSignIn": true,
  "continue.stickybitGoogleOAuthPort": 8765
}
```

Deploy via:

- Group Policy (Windows)
- MDM Profile (macOS)
- Ansible/Chef/Puppet

---

## Bulk Installation Scripts

### Linux/macOS

Create `install-stickybit.sh`:

```bash
#!/bin/bash

VSIX_PATH="./stickybit-1.3.39.vsix"

echo "Installing Stickybit extension..."

# Check if VS Code is installed
if ! command -v code &> /dev/null; then
    echo "Error: VS Code is not installed or not in PATH"
    exit 1
fi

# Install extension
code --install-extension "$VSIX_PATH" --force

echo "Stickybit installed successfully!"
echo "Please restart VS Code and configure OAuth settings."
echo "Refer to STICKYBIT_SETUP_GUIDE.md for configuration steps."
```

Run on each machine:

```bash
chmod +x install-stickybit.sh
./install-stickybit.sh
```

### Windows PowerShell

Create `Install-Stickybit.ps1`:

```powershell
# Install Stickybit Extension

$vsixPath = ".\stickybit-1.3.39.vsix"

Write-Host "Installing Stickybit extension..." -ForegroundColor Green

# Check if VS Code is installed
$codePath = Get-Command code -ErrorAction SilentlyContinue

if (-not $codePath) {
    Write-Host "Error: VS Code is not installed or not in PATH" -ForegroundColor Red
    exit 1
}

# Install extension
& code --install-extension $vsixPath --force

Write-Host "Stickybit installed successfully!" -ForegroundColor Green
Write-Host "Please restart VS Code and configure OAuth settings."
Write-Host "Refer to STICKYBIT_SETUP_GUIDE.md for configuration steps."
```

Run in PowerShell:

```powershell
.\Install-Stickybit.ps1
```

---

## Team Onboarding Process

### Step-by-Step for New Team Members:

1. **Verify Prerequisites**

   - [ ] VS Code 1.70.0+ installed
   - [ ] Has `@sn15.ai` Google account
   - [ ] Network access (no firewall blocking port 8765)

2. **Provide Files**

   - [ ] Send `stickybit-1.3.39.vsix`
   - [ ] Send `STICKYBIT_SETUP_GUIDE.md`
   - [ ] Share OAuth credentials via secure method

3. **Guide Installation**

   - [ ] Walk through installation (or send guide)
   - [ ] Verify configuration in VS Code settings
   - [ ] Test OAuth login works

4. **Verification**
   - [ ] User can see Stickybit in VS Code sidebar
   - [ ] User successfully signed in with `@sn15.ai` email
   - [ ] Chat interface loads properly

---

## Troubleshooting Common Issues

### Issue: Port 8765 Blocked by Firewall

**Solution:**

1. Add firewall exception for port 8765 (localhost only)
2. Or change port in both:
   - VS Code setting: `continue.stickybitGoogleOAuthPort`
   - Google OAuth redirect URI: `http://127.0.0.1:[NEW_PORT]/oauth2callback`

### Issue: OAuth Credentials Not Working

**Check:**

1. Client ID and Secret copied correctly (no extra spaces)
2. Redirect URI registered in Google Cloud Console
3. OAuth consent screen configured
4. User has `@sn15.ai` email (not personal Gmail)

### Issue: Extension Not Loading

**Steps:**

1. Check VS Code version: Help → About
2. Reinstall: `code --uninstall-extension SN15.stickybit && code --install-extension stickybit-1.3.39.vsix`
3. Clear VS Code cache: Delete `~/.vscode/extensions/sn15.stickybit-*`
4. Check logs: View → Output → Select "Stickybit" from dropdown

---

## Updating to New Versions

When a new version is released (e.g., `stickybit-1.3.40.vsix`):

### Step 1: Notify Team

Send notification about the update with changelog

### Step 2: Distribute New VSIX

Replace old file in shared location with new version

### Step 3: Users Update

Users can update via:

```bash
# Install new version (will replace old one)
code --install-extension stickybit-1.3.40.vsix --force
```

**Note:** OAuth settings persist across updates (no reconfiguration needed)

---

## Network Requirements

### Outbound Connections Required:

- **Google OAuth**: `accounts.google.com`, `oauth2.googleapis.com`
- **Port 8765**: Localhost only (for OAuth redirect)

### Firewall Rules:

```bash
# Allow localhost port 8765 (OAuth callback)
# No external access needed - internal only
```

---

## Monitoring & Analytics

### Usage Tracking (Optional)

To track adoption across team:

1. **Check installed extensions**:

   ```bash
   code --list-extensions | grep stickybit
   ```

2. **Create usage survey** (manual check-in with team)

3. **Monitor OAuth login attempts** (via Google Cloud Console logs)

---

## Security Considerations

### Access Control:

- ✅ Only `@sn15.ai` domains can authenticate
- ✅ OAuth tokens stored locally (not centralized)
- ✅ No data sent to external servers (besides Google OAuth)

### Credential Rotation:

If OAuth credentials need rotation:

1. Create new OAuth client in Google Cloud Console
2. Distribute new Client ID/Secret to team
3. Team updates settings in VS Code
4. Revoke old OAuth client

### Incident Response:

If credentials are compromised:

1. Immediately disable OAuth client in Google Cloud Console
2. Create new OAuth client with different credentials
3. Force team to reconfigure with new credentials

---

## Support Escalation

### Level 1: User Self-Service

- User follows `STICKYBIT_SETUP_GUIDE.md`
- Checks troubleshooting section

### Level 2: Administrator Support

- Admin helps with OAuth configuration
- Verifies network/firewall settings
- Reinstalls extension if needed

### Level 3: Developer Support

- Contact extension developers at developer@sn15.ai
- Provide logs: Command Palette → "Stickybit: View Logs"
- GitHub issues: https://github.com/sn15ai/stickybit/issues

---

## Rollback Plan

If issues arise with Stickybit:

### Temporary Disable:

```bash
code --disable-extension SN15.stickybit
```

### Complete Uninstall:

```bash
code --uninstall-extension SN15.stickybit
```

### Restore Previous Version:

```bash
code --install-extension stickybit-1.3.38.vsix --force
```

---

## File Locations Reference

### Extension Installation Paths:

**Linux:**

```
~/.vscode/extensions/sn15.stickybit-1.3.39/
```

**macOS:**

```
~/.vscode/extensions/sn15.stickybit-1.3.39/
```

**Windows:**

```
%USERPROFILE%\.vscode\extensions\sn15.stickybit-1.3.39\
```

### Settings Location:

**Linux/macOS:**

```
~/.config/Code/User/settings.json
```

**Windows:**

```
%APPDATA%\Code\User\settings.json
```

---

## Deployment Checklist

- [ ] OAuth Client created in Google Cloud Console
- [ ] Redirect URI registered: `http://127.0.0.1:8765/oauth2callback`
- [ ] Client ID and Secret saved securely
- [ ] `stickybit-1.3.39.vsix` available in shared location
- [ ] `STICKYBIT_SETUP_GUIDE.md` distributed to team
- [ ] OAuth credentials shared via secure channel
- [ ] Installation tested on sample machine
- [ ] Firewall rules configured (if needed)
- [ ] Support channels established
- [ ] Team notified about rollout

---

## Contact Information

**Technical Issues**: developer@sn15.ai
**Access/Security Issues**: support@sn15.ai
**GitHub Repository**: https://github.com/sn15ai/stickybit

---

**Deployment Date**: March 30, 2026
**Version**: 1.3.39
**Platform**: VS Code Extension
**Publisher**: SN15
