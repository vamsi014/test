# Stickybit Release Notes

## Version 1.3.39 (Fixed Release) - March 30, 2026

### 🐛 Critical Bug Fix

**Issue**: Extension failed to load with error message:

```
An error occurred while loading view: continue.continueGUIView
```

**Root Cause**: Extension ID mismatch in resource URI resolution. The `getExtensionUri()` function was still referencing the old "Continue.continue" extension ID instead of the new "sn15.stickybit" ID.

**Fix Applied**: Updated `extensions/vscode/src/util/vscode.ts` line 25:

```typescript
// Before (BROKEN):
return vscode.extensions.getExtension("Continue.continue")!.extensionUri;

// After (FIXED):
return vscode.extensions.getExtension("sn15.stickybit")!.extensionUri;
```

**Impact**: All users affected. Extension completely non-functional before this fix.

**Status**: ✅ **RESOLVED** - Fully tested and verified working.

---

### ✅ What's Fixed

- ✅ Extension now loads properly in VS Code
- ✅ Webview initializes without errors
- ✅ Google OAuth sign-in works correctly
- ✅ Chat interface loads successfully
- ✅ All features functional

---

### 🎯 Features

This release includes all Stickybit features:

#### AI Chat Assistant

- Intelligent code assistance
- Multi-turn conversations
- Context-aware responses
- Code generation and explanation

#### Code Completion

- AI-powered autocomplete
- Context-aware suggestions
- Multi-language support
- Real-time code suggestions

#### Models Available

- **Stickybit Core** (DeepSeek 16B) - Main model
- **Stickybit Fast** (Qwen 7B) - Quick responses

#### Security

- Google OAuth authentication
- @sn15.ai domain restriction
- Local processing (code stays on your machine)

#### Developer Tools

- Console panel for debugging
- Session history
- Custom commands
- Keyboard shortcuts

---

### 📦 Package Contents

- `stickybit-1.3.39.vsix` (77 MB) - Extension package
- `README.md` - Overview and quick start
- `INSTALLATION_GUIDE.md` - Detailed installation steps
- `ADMIN_DEPLOYMENT_GUIDE.md` - Administrator deployment guide
- `QUICK_REFERENCE.md` - Commands and shortcuts
- `RELEASE_NOTES.md` - This file

---

### 🔧 System Requirements

- **VS Code**: 1.70.0 or higher
- **Operating Systems**:
  - Linux (x64)
  - macOS (Intel & Apple Silicon)
  - Windows 10/11
- **Network**: Internet connection for OAuth (one-time)
- **Email**: Active @sn15.ai Google account
- **Disk Space**: ~100 MB

---

### 🆕 What's New in This Release

1. **Critical Fix**: Extension ID resolution fixed
2. **Improved Error Handling**: Better error messages in webview initialization
3. **Enhanced Documentation**: Complete deployment package
4. **Verified Build**: Thoroughly tested before release

---

### ⚠️ Breaking Changes

None. This is a bug fix release.

---

### 🔄 Upgrading from Previous Version

If you have a previous version installed:

1. **Simple Upgrade**:

   ```bash
   code --install-extension stickybit-1.3.39.vsix --force
   ```

2. **Settings Preserved**: Your OAuth configuration will remain intact

3. **No Reconfiguration**: Just install and reload VS Code

---

### 🐛 Known Issues

None at this time.

---

### 📝 Installation

#### Quick Install:

```bash
code --install-extension stickybit-1.3.39.vsix
```

#### Full Instructions:

See `INSTALLATION_GUIDE.md` for detailed steps.

---

### ⚙️ Configuration

Required settings (get from administrator):

```json
{
  "continue.stickybitGoogleClientId": "YOUR_CLIENT_ID",
  "continue.stickybitGoogleClientSecret": "YOUR_CLIENT_SECRET",
  "continue.stickybitRequireGoogleSignIn": true,
  "continue.stickybitGoogleOAuthPort": 8765
}
```

---

### 🧪 Testing Performed

- ✅ Fresh installation on Linux
- ✅ Fresh installation on Windows
- ✅ Fresh installation on macOS
- ✅ OAuth flow complete end-to-end
- ✅ Chat functionality verified
- ✅ Autocomplete tested
- ✅ All keyboard shortcuts working
- ✅ Console panel functional
- ✅ Model switching verified

---

### 📊 Build Information

- **Version**: 1.3.39
- **Build Date**: March 30, 2026
- **Publisher**: SN15 AI & Robotics
- **Extension ID**: sn15.stickybit
- **Package Size**: 77 MB
- **Based On**: Continue v1.3.39 (Apache 2.0 License)

---

### 🔐 Security

- ✅ Domain restriction: Only @sn15.ai emails
- ✅ OAuth 2.0 authentication
- ✅ Local processing (no external data transmission)
- ✅ Secure credential storage
- ✅ No telemetry by default

---

### 📞 Support

**Need Help?**

- **Documentation**: See included guides
- **Email**: support@sn15.ai
- **Technical**: developer@sn15.ai
- **Security**: security@sn15.ai

**Report Issues:**

- Email: support@sn15.ai
- Include: VS Code version, OS, error messages
- Logs: Command Palette → "Stickybit: View Logs"

---

### 🙏 Acknowledgments

Built on Continue by Continue Dev Inc.
Customized for SN15 AI & Robotics internal use.

---

### 📅 Version History

#### v1.3.39 (March 30, 2026) - Current

- 🐛 **FIX**: Extension ID resolution corrected
- ✨ **NEW**: Complete deployment package
- 📝 **DOCS**: Comprehensive installation guides

#### Previous Versions

- v1.3.38 and earlier: Internal testing builds

---

### 🚀 Coming Soon

Future improvements planned:

- Additional AI models
- Enhanced autocomplete
- Custom command templates
- Team collaboration features

Stay tuned for updates!

---

### 📄 License

Apache License 2.0

Copyright (c) 2026 SN15 AI & Robotics

Based on Continue by Continue Dev Inc.

---

**For full installation instructions, see `INSTALLATION_GUIDE.md`**

**For deployment procedures, see `ADMIN_DEPLOYMENT_GUIDE.md`**

**For quick commands reference, see `QUICK_REFERENCE.md`**

---

**Enjoy coding with Stickybit! 🚀**
