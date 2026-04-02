# Stickybit Installation Guide

**For**: End Users (Developers)
**Time**: 5-10 minutes
**Version**: 1.3.39

---

## ✅ Prerequisites

Before you start, make sure you have:

- [ ] VS Code installed (version 1.70.0+)
- [ ] Active @sn15.ai Google account
- [ ] OAuth credentials from your administrator
- [ ] The `stickybit-1.3.39.vsix` file

---

## 📥 Step 1: Install Extension

### Option A: Command Line (Recommended)

Open terminal and run:

```bash
code --install-extension /path/to/stickybit-1.3.39.vsix
```

Example:

```bash
cd ~/Downloads
code --install-extension stickybit-1.3.39.vsix
```

### Option B: VS Code UI

1. Open VS Code
2. Click Extensions icon (left sidebar) or press `Ctrl+Shift+X`
3. Click "..." menu (top-right corner)
4. Select "Install from VSIX..."
5. Navigate to `stickybit-1.3.39.vsix`
6. Click "Install"

**✅ Extension installed!** You should see "Stickybit" in your extensions list.

---

## ⚙️ Step 2: Configure OAuth

### 2.1 Open VS Code Settings

Press `Ctrl+,` or go to **File → Preferences → Settings**

### 2.2 Search for "Stickybit"

Type "Stickybit" in the search bar.

### 2.3 Configure Required Settings

Get these values from your administrator:

#### **Stickybit: Google Client Id**

- Paste the Client ID you received
- Format: `123456789-xxxxxxxx.apps.googleusercontent.com`

#### **Stickybit: Google Client Secret**

- Paste the Client Secret you received
- Format: `GOCSPX-xxxxxxxxxxxx`

#### **Stickybit: Require Google Sign In**

- ✅ Keep this **ENABLED** (checked)

#### **Stickybit: Google OAuth Port**

- Default: `8765`
- Only change if you have a port conflict

### 2.4 Save Settings

Settings auto-save. You're done with configuration!

---

## 🔄 Step 3: Reload VS Code

Reload VS Code to activate the extension:

1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type: "Reload Window"
3. Press Enter

---

## 🎉 Step 4: Sign In

### 4.1 Open Stickybit

Click the **Stickybit icon** in the Activity Bar (left sidebar).

You should see the Google sign-in screen.

### 4.2 Authenticate

1. Click **"Sign in with Google"**
2. Your browser will open
3. Select your **@sn15.ai** Google account
4. Grant permissions when prompted
5. You'll be redirected back to VS Code

**✅ Success!** You should now see the Stickybit chat interface.

---

## ✨ Step 5: Test It Out

### Try Your First Chat

1. In the Stickybit sidebar, type:

   ```
   Hello! Can you help me write a Python function?
   ```

2. You should get a response from Stickybit

### Test Autocomplete

1. Open any code file
2. Start typing code
3. Press `Ctrl+Space` to trigger suggestions
4. AI-powered completions should appear

---

## 🎛️ Features Overview

### Chat Interface

- Ask coding questions
- Get explanations
- Request code examples
- Debug issues

### Autocomplete

- AI-powered code completion
- Context-aware suggestions
- Multi-language support

### Console (Optional)

- View → Open View → "Stickybit Console"
- See model interactions
- Debug issues

---

## 🔧 Available Models

**Stickybit Core (DeepSeek 16B)**

- Main model for complex tasks
- Best quality responses

**Stickybit Fast (Qwen 7B)**

- Quick responses
- Good for simple queries

Switch models using the dropdown in the Stickybit sidebar.

---

## ⌨️ Keyboard Shortcuts

| Action              | Shortcut        |
| ------------------- | --------------- |
| Open Stickybit Chat | `Ctrl+L`        |
| Add Code to Chat    | `Ctrl+Shift+L`  |
| Quick Edit          | `Ctrl+I`        |
| Debug Terminal      | `Ctrl+Shift+R`  |
| Toggle Autocomplete | `Ctrl+K Ctrl+A` |

---

## 🐛 Troubleshooting

### "Sign in failed"

- ✅ Verify you're using an @sn15.ai email
- ✅ Check OAuth credentials are correct
- ✅ Try: Command Palette → "Stickybit: Clear Stickybit Google Sign-In"

### "Extension not loading"

- ✅ Reload window: `Ctrl+Shift+P` → "Reload Window"
- ✅ Check extension is enabled in Extensions panel
- ✅ Reinstall: `code --install-extension stickybit-1.3.39.vsix --force`

### "OAuth redirect failed"

- ✅ Check firewall allows port 8765
- ✅ Verify your network isn't blocking localhost
- ✅ Try a different OAuth port in settings

### "No models available"

- ✅ Check your internet connection
- ✅ Verify sign-in is successful
- ✅ Contact your administrator

---

## 🆘 Getting Help

### Documentation

- **Quick Reference**: `QUICK_REFERENCE.md`
- **Admin Guide**: `ADMIN_DEPLOYMENT_GUIDE.md`
- **Release Notes**: `RELEASE_NOTES.md`

### Support Channels

- **Email**: support@sn15.ai
- **Internal**: Contact your team administrator
- **Technical Issues**: developer@sn15.ai

---

## 🔄 Updating Stickybit

When a new version is released:

1. Download the new `.vsix` file
2. Install it the same way (will overwrite old version)
3. Reload VS Code
4. Your settings and authentication will be preserved

---

## ✅ Verification Checklist

After installation, verify:

- [ ] Stickybit icon visible in left sidebar
- [ ] Can open Stickybit panel
- [ ] Google sign-in works
- [ ] Chat interface loads
- [ ] Can select models
- [ ] Can send/receive messages
- [ ] Autocomplete suggestions appear

---

## 🎯 Next Steps

Now that Stickybit is installed:

1. ✅ **Explore**: Try different commands and features
2. ✅ **Learn**: Check `QUICK_REFERENCE.md` for tips
3. ✅ **Share**: Help teammates install it
4. ✅ **Feedback**: Report issues to support@sn15.ai

---

**Happy coding with Stickybit! 🚀**
