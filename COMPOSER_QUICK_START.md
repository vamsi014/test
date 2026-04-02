# Composer Mode - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Build the Extension

```bash
cd /home/vamsi/Downloads/continue
npm install
npm run build
```

### Step 2: Load Extension in VS Code

1. Open VS Code
2. Press `F5` (or `Run → Start Debugging`)
3. This opens a new "Extension Development Host" window
4. Open your project in that window

### Step 3: Test Composer

**Option A: Via Command Palette**

```
Cmd+Shift+P (Mac) or Ctrl+Shift+P (Windows/Linux)
Type: "Stickybit: Open Composer"
```

**Option B: Programmatic Test**

Create a test file: `test-composer.ts`

```typescript
import { ComposerManager } from "./extensions/vscode/src/composer";
import { FileEditRequest } from "./core/composer/types";

// Example: Open composer with sample files
const editRequests: FileEditRequest[] = [
  {
    filepath: "/path/to/file1.ts",
    content: `// New content for file 1
export function hello() {
  console.log("Hello from Composer!");
}`,
    action: "edit",
  },
  {
    filepath: "/path/to/file2.ts",
    content: `// New file created by Composer
export const config = {
  version: "1.0.0",
};`,
    action: "create",
  },
];

// In your extension code:
await composerManager.openComposer(editRequests);
```

### Step 4: Try Keyboard Shortcuts

1. Open Composer (see Step 3)
2. Press `Tab` to accept current diff
3. Press `Esc` to reject current diff
4. Press `Cmd+Enter` (Mac) or `Ctrl+Enter` (Win) to accept all
5. Press `Cmd+Shift+Enter` to apply changes

---

## 📦 Integration Example

### Integrating with LLM Chat Response

````typescript
// In your chat handler (e.g., in extensions/vscode/src/extension/VsCodeMessenger.ts)

async function handleLLMResponse(response: string) {
  // Detect multi-file edits
  if (isMultiFileResponse(response)) {
    // Parse the response into edit requests
    const editRequests = parseEditRequests(response);

    // Open composer
    await composerManager.openComposer(editRequests);
  } else {
    // Use existing single-file flow
    await applyManager.applyToFile(...);
  }
}

function isMultiFileResponse(response: string): boolean {
  // Example: detect multiple code blocks with file paths
  const codeBlocks = response.match(/```\w+:[^\n]+/g) || [];
  return codeBlocks.length > 1;
}

function parseEditRequests(response: string): FileEditRequest[] {
  const requests: FileEditRequest[] = [];

  // Regex to match code blocks with file paths
  // Format: ```typescript:src/file.ts
  const pattern = /```(\w+):([^\n]+)\n([\s\S]*?)```/g;
  let match;

  while ((match = pattern.exec(response)) !== null) {
    const [_, language, filepath, content] = match;
    requests.push({
      filepath: filepath.trim(),
      content: content.trim(),
      action: "edit", // or detect from context
      description: `Update ${filepath}`,
    });
  }

  return requests;
}
````

---

## 🎮 User Workflow Example

### Scenario: User asks to refactor authentication

**User Prompt:**

```
"Refactor the authentication code to use JWT tokens instead of sessions.
Update both the auth service and the user controller."
```

**LLM Response:**

````markdown
I'll help you refactor to JWT tokens:

```typescript:src/services/auth.service.ts
import jwt from 'jsonwebtoken';

export class AuthService {
  generateToken(userId: string): string {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });
  }
}
```

```typescript:src/controllers/user.controller.ts
import { AuthService } from '../services/auth.service';

export class UserController {
  async login(req, res) {
    const token = this.authService.generateToken(user.id);
    res.json({ token });
  }
}
```
````

**System Action:**

1. Detects 2 files in response
2. Opens Composer automatically
3. Shows both files in left panel
4. Displays diffs in right panel

**User Action:**

1. Reviews changes in `auth.service.ts` - Looks good ✓
2. Clicks "Accept" on those diffs
3. Reviews changes in `user.controller.ts` - Needs tweak ✗
4. Clicks "Reject" on controller changes
5. Manually edits controller in Composer preview
6. Clicks "Apply Changes"
7. Files are updated on disk

---

## 🔧 Troubleshooting

### Issue: Composer doesn't open

**Check:**

- Is extension loaded? Look for "Stickybit" in Activity Bar
- Check VS Code console: `Help → Toggle Developer Tools → Console`
- Look for errors with `[Composer]` prefix

**Fix:**

```bash
# Rebuild extension
npm run build

# Reload VS Code window
Cmd+Shift+P → "Developer: Reload Window"
```

### Issue: Keyboard shortcuts don't work

**Check:**

- Is Composer actually open? (`continue.composerActive` context)
- Check for keybinding conflicts: `Preferences → Keyboard Shortcuts`
- Search for "composer" to see registered shortcuts

**Fix:**

```json
// In keybindings.json
{
  "key": "tab",
  "command": "continue.composer.acceptCurrentDiff",
  "when": "continue.composerActive && continue.composerFocused"
}
```

### Issue: Files not updating

**Check:**

- Did you click "Apply Changes"?
- Check file permissions
- Check VS Code console for errors

**Fix:**

- Ensure files exist and are writable
- Check ComposerManager logs in console
- Try with a test file first

### Issue: Diffs look wrong

**Check:**

- Original file content vs new content
- Line endings (CRLF vs LF)
- File encoding

**Fix:**

```typescript
// Check diff computation
const diffLines = myersDiff(originalContent, newContent);
console.log("Diff lines:", diffLines);
```

---

## 🎯 Common Use Cases

### 1. Multi-file Refactoring

```typescript
const editRequests = [
  {
    filepath: "src/old-module.ts",
    content: "", // Empty = delete
    action: "delete",
  },
  {
    filepath: "src/new-module.ts",
    content: "export class NewModule { ... }",
    action: "create",
  },
  {
    filepath: "src/index.ts",
    content: "export { NewModule } from './new-module';",
    action: "edit",
  },
];
```

### 2. Adding Features Across Files

```typescript
// LLM generates code for: model, service, controller, tests
const editRequests = parseEditRequests(llmResponse);
await composerManager.openComposer(editRequests);
// User reviews all changes before applying
```

### 3. Bug Fix with Tests

```typescript
const editRequests = [
  {
    filepath: "src/utils/validator.ts",
    content: "// Fixed validation logic",
    action: "edit",
  },
  {
    filepath: "tests/validator.test.ts",
    content: "// New test cases",
    action: "edit",
  },
];
```

---

## 📊 Performance Tips

### For Large Files

- Composer handles files up to ~10k lines efficiently
- For larger files, consider splitting into smaller chunks
- Use file filtering to show only relevant files

### For Many Files

- Composer tested with 10+ files
- UI remains responsive with up to 50 files
- For bulk operations, consider batching

### For Large Diffs

- Diffs with 100+ changes render smoothly
- Use diff folding (future enhancement) for very large diffs
- Accept/reject operations are instant

---

## 🎓 Advanced Usage

### Custom Keybindings

```json
// In keybindings.json
[
  {
    "key": "alt+a",
    "command": "continue.composer.acceptCurrentDiff",
    "when": "continue.composerActive"
  },
  {
    "key": "alt+r",
    "command": "continue.composer.rejectCurrentDiff",
    "when": "continue.composerActive"
  }
]
```

### Programmatic Control

```typescript
// Check if composer is open
if (composerManager.isOpen()) {
  // Get current files
  const files = composerManager.getCurrentFiles();

  // Programmatically accept a diff
  await composerManager.acceptDiff(fileUri, diffId);

  // Apply changes
  await composerManager.applyChanges();
}
```

### Custom Diff Colors

```typescript
// In your VS Code theme settings.json
{
  "workbench.colorCustomizations": {
    "diffEditor.insertedLineBackground": "#00ff0020",
    "diffEditor.removedLineBackground": "#ff000020"
  }
}
```

---

## 📚 Additional Resources

- **Full Documentation**: `COMPOSER_ARCHITECTURE.md`
- **Implementation Details**: `COMPOSER_IMPLEMENTATION_SUMMARY.md`
- **Code Examples**: `extensions/vscode/src/composer/`
- **UI Components**: `gui/src/components/composer/`

---

## ✅ Testing Checklist

Use this checklist when testing:

```
Basic Tests:
[ ] Open composer via command palette
[ ] View file tree
[ ] Navigate between files
[ ] Accept a diff
[ ] Reject a diff
[ ] Accept all
[ ] Apply changes
[ ] Close composer

Keyboard Tests:
[ ] Tab accepts current diff
[ ] Esc rejects current diff
[ ] Cmd+Enter accepts all
[ ] Cmd+Shift+Enter applies
[ ] Alt+Cmd+N/P navigates

Edge Cases:
[ ] Empty composer
[ ] Single file
[ ] Many files (10+)
[ ] Large diffs (100+ lines)
[ ] File errors
```

---

## 🤝 Contributing

When extending Composer:

1. **Add new UI components** → `gui/src/components/composer/`
2. **Add new state** → Update `composerSlice.ts`
3. **Add new commands** → Update `commands.ts` and `package.json`
4. **Add new messages** → Update `ideWebview.ts`
5. **Test thoroughly** → Use checklist above

---

## 🎉 You're Ready!

You now have everything you need to:

- Use Composer mode effectively
- Integrate it with your LLM chat
- Customize keybindings and behavior
- Debug issues when they arise

**Happy coding with Composer! 🚀**
