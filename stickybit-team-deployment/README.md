# Stickybit - SN15 AI Coding Assistant

**Version**: 1.3.39 (Fixed Release)
**Release Date**: March 30, 2026
**Publisher**: SN15 AI & Robotics

---

## 📦 Quick Start

### For End Users (Developers)

1. Install `stickybit-1.3.39.vsix` in VS Code
2. Configure OAuth credentials (get from admin)
3. Sign in with your `@sn15.ai` Google account
4. Start coding with AI assistance!

### For Administrators

1. Set up Google OAuth client (one-time setup)
2. Distribute VSIX and credentials to team
3. Refer to `ADMIN_DEPLOYMENT_GUIDE.md`

---

## 📄 Documentation Files

| File                          | Purpose                   | For            |
| ----------------------------- | ------------------------- | -------------- |
| **INSTALLATION_GUIDE.md**     | Step-by-step installation | End Users      |
| **ADMIN_DEPLOYMENT_GUIDE.md** | IT/admin deployment guide | Administrators |
| **QUICK_REFERENCE.md**        | Commands & shortcuts      | All Users      |
| **RELEASE_NOTES.md**          | Version history & fixes   | All Users      |

---

## 🎯 What is Stickybit?

Stickybit is SN15's customized AI coding assistant built on Continue:

- ✅ **Secure**: Google Sign-In required (only @sn15.ai emails)
- ✅ **Powerful**: AI chat, code completion, debugging assistance
- ✅ **Customized**: SN15 branding and internal configuration
- ✅ **Private**: Runs locally, code stays on your machine

---

## 🚀 Installation (Quick)

### Command Line (Fastest)

```bash
code --install-extension stickybit-1.3.39.vsix
```

### VS Code UI

1. Extensions → "..." menu → "Install from VSIX..."
2. Select `stickybit-1.3.39.vsix`
3. Reload VS Code

---

## ⚙️ System Requirements

- **VS Code**: 1.70.0 or higher
- **OS**: Linux, macOS, Windows
- **Email**: Active @sn15.ai Google account
- **Disk**: ~100 MB free space
- **Network**: Internet for OAuth (one-time)

---

## 🔐 OAuth Setup Required

Every user needs these credentials from their administrator:

1. **Google OAuth Client ID**
2. **Google OAuth Client Secret**

Configure in VS Code Settings under "Stickybit".

---

## 🐛 This Release Fixes

**Critical Bug Fix**: Extension failed to load with "An error occurred while loading view" error.

**Root Cause**: Extension ID mismatch in resource loading.

**Status**: ✅ **FIXED** - Fully tested and working.

---

## 📞 Support

- **General**: support@sn15.ai
- **Technical**: developer@sn15.ai
- **Security**: security@sn15.ai
- **Website**: https://sn15.ai

---

## 📖 Next Steps

1. **End Users**: Read `INSTALLATION_GUIDE.md`
2. **Administrators**: Read `ADMIN_DEPLOYMENT_GUIDE.md`
3. **Everyone**: Keep `QUICK_REFERENCE.md` handy

---

**Let's build amazing things with AI! 🚀**
