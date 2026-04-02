# Stickybit Extension - Deployment Package

## 📦 What's Included

This package contains everything needed to deploy Stickybit across your team:

```
stickybit-deployment/
├── stickybit-1.3.39.vsix          # VS Code extension (77 MB)
├── STICKYBIT_SETUP_GUIDE.md       # End-user installation guide
├── ADMIN_DEPLOYMENT_GUIDE.md      # Administrator/IT deployment guide
└── DEPLOYMENT_README.md           # This file
```

---

## 🚀 Quick Start

### For End Users (Developers)

👉 **Follow: `STICKYBIT_SETUP_GUIDE.md`**

TL;DR:

1. Install `stickybit-1.3.39.vsix` in VS Code
2. Configure OAuth settings (get credentials from your admin)
3. Sign in with your `@sn15.ai` Google account

### For Administrators (IT/DevOps)

👉 **Follow: `ADMIN_DEPLOYMENT_GUIDE.md`**

TL;DR:

1. Set up Google OAuth client (one-time)
2. Distribute `.vsix` file and credentials securely
3. Support team during installation

---

## 📋 Distribution Checklist

Before distributing to your team:

- [ ] Created Google OAuth 2.0 Client
- [ ] Saved Client ID and Client Secret securely
- [ ] Tested installation on your own machine
- [ ] Verified authentication works with `@sn15.ai` account
- [ ] Prepared secure method to share OAuth credentials
- [ ] Reviewed both setup guides

---

## 🔐 OAuth Credentials Required

Every user needs these credentials (get from admin):

1. **Google OAuth Client ID**

   - Format: `123456789-xxxxxx.apps.googleusercontent.com`
   - Configured in VS Code setting: `Stickybit: Google Client Id`

2. **Google OAuth Client Secret**
   - Format: `GOCSPX-xxxxxxxxxxxxx`
   - Configured in VS Code setting: `Stickybit: Google Client Secret`

**⚠️ Security Note:** Share credentials via password manager, not email/Slack in plain text.

---

## 🎯 What is Stickybit?

Stickybit is SN15's internal AI coding assistant, customized for our team:

✅ **Google Sign-In Required** - Only `@sn15.ai` emails allowed
✅ **SN15 Branding** - Custom logo and interface
✅ **AI-Powered Assistance** - Code completion, chat, debugging
✅ **Based on Continue** - Open source, locally running

---

## 📊 System Requirements

- **VS Code**: Version 1.70.0 or higher
- **OS**: Linux, macOS, or Windows
- **Internet**: Required for OAuth authentication
- **Email**: Active `@sn15.ai` Google account
- **Disk Space**: ~100 MB for extension

---

## 🛠️ Installation Methods

### Method 1: Command Line (Fastest)

```bash
code --install-extension stickybit-1.3.39.vsix
```

### Method 2: VS Code UI (Easier)

1. Extensions panel → "..." menu
2. "Install from VSIX..."
3. Select `stickybit-1.3.39.vsix`

---

## 🔧 Configuration Overview

After installation, configure in VS Code Settings (Ctrl+,):

| Setting                             | Value      | Required |
| ----------------------------------- | ---------- | -------- |
| `Stickybit: Google Client Id`       | From admin | ✅ Yes   |
| `Stickybit: Google Client Secret`   | From admin | ✅ Yes   |
| `Stickybit: Require Google Sign In` | `true`     | ✅ Yes   |
| `Stickybit: Google OAuth Port`      | `8765`     | Optional |

---

## ✅ Verification Steps

After installation, verify it's working:

1. **Check Extension Installed**

   - Extensions panel → Search "Stickybit"
   - Should see "Stickybit" by SN15

2. **Open Sidebar**

   - Click Stickybit icon in Activity Bar
   - Should see sign-in screen

3. **Test Authentication**

   - Click "Sign in with Google"
   - Authenticate with `@sn15.ai` account
   - Should see chat interface

4. **Test Chat**
   - Type a message: "Hello, what can you help with?"
   - Should get a response

---

## 🐛 Common Issues & Solutions

### "Sign in failed"

- ✅ Check OAuth credentials are correct
- ✅ Verify email ends with `@sn15.ai`
- ✅ Try: Command Palette → "Stickybit: Clear Stickybit Google Sign-In"

### "Extension not found"

- ✅ Reinstall: `code --install-extension stickybit-1.3.39.vsix --force`
- ✅ Reload window: `Ctrl+Shift+P` → "Reload Window"

### "OAuth redirect failed"

- ✅ Check firewall allows port 8765
- ✅ Verify redirect URI in Google Cloud Console

📖 **Full troubleshooting**: See `STICKYBIT_SETUP_GUIDE.md`

---

## 🆘 Getting Help

### For Users:

1. Check `STICKYBIT_SETUP_GUIDE.md` troubleshooting section
2. Contact your team administrator
3. Email: support@sn15.ai

### For Administrators:

1. Check `ADMIN_DEPLOYMENT_GUIDE.md`
2. View logs: Command Palette → "Stickybit: View Logs"
3. Email: developer@sn15.ai
4. GitHub: https://github.com/sn15ai/stickybit/issues

---

## 🔄 Updates

When new versions are released:

1. **Check for updates** from your administrator
2. **Install new version**: Same process, just replace `.vsix` file
3. **Settings preserved**: OAuth configuration persists across updates

---

## 📝 Version Information

- **Extension**: Stickybit
- **Version**: 1.3.39
- **Release Date**: March 30, 2026
- **Publisher**: SN15
- **Based on**: Continue (Apache 2.0 License)
- **Platform**: VS Code Extension

---

## 🔒 Security & Privacy

- ✅ **Domain Restriction**: Only `@sn15.ai` emails allowed
- ✅ **Local Processing**: Runs on your machine
- ✅ **No External Data**: Code doesn't leave your environment
- ✅ **OAuth Standard**: Industry-standard authentication
- ✅ **Open Source Base**: Based on Continue (open source)

---

## 📞 Contact Information

**General Support**: support@sn15.ai
**Technical Issues**: developer@sn15.ai
**Security Concerns**: security@sn15.ai
**Website**: https://sn15.ai

---

## 📄 License

Apache License 2.0

Copyright (c) 2026 SN15 AI & Robotics

Based on Continue by Continue Dev Inc.

---

**Ready to deploy?** Start with the appropriate guide:

- 👤 **Users**: `STICKYBIT_SETUP_GUIDE.md`
- 🔧 **Admins**: `ADMIN_DEPLOYMENT_GUIDE.md`
