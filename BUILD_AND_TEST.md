# Quick Build & Test Composer Integration

## 🚀 Build the Extension

```bash
cd /home/vamsi/Downloads/continue

# Install dependencies (if not already done)
npm install

# Build the extension
npm run build
```

## 🧪 Test Composer Integration

### Option 1: Test with Multi-File Code Blocks

1. Open VS Code and load the extension (F5 for debug mode)
2. Open Stickybit chat (Cmd+L / Ctrl+L)
3. Ask the LLM:

```
Create a simple Express API with:
1. A server.ts file with the Express app
2. A routes.ts file with route definitions
3. A utils.ts file with helper functions
```

4. When LLM responds with multiple code blocks, you'll see a **"Composer" button** next to "Apply"
5. Click "Composer" → Opens multi-file preview
6. Review all changes → Accept/Reject → Apply

### Option 2: Manual Test with Existing Code

Create a test file `test-composer-integration.ts`:

```typescript
// Test message with multiple code blocks
const testMessage = `
Here are the files you need:

\`\`\`typescript:src/server.ts
import express from 'express';

const app = express();
const PORT = 3000;

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});
\`\`\`

\`\`\`typescript:src/routes.ts
import { Router } from 'express';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

export default router;
\`\`\`

\`\`\`typescript:src/utils.ts
export function logger(message: string) {
  console.log(\`[\${new Date().toISOString()}] \${message}\`);
}
\`\`\`
`;
```

The Composer button will automatically appear when there are multiple code blocks.

## ✅ What to Check

### Visual Checks:

- [ ] **"Composer" button** appears next to "Apply" when multiple code blocks present
- [ ] Button has file icon (document with lines)
- [ ] Tooltip shows "Open in Composer (Multi-file)"
- [ ] Button only shows when ≥2 code blocks detected

### Functional Checks:

- [ ] Clicking "Composer" opens the Composer panel
- [ ] All code blocks from message are loaded
- [ ] File paths are correctly parsed (from `language:filepath` syntax)
- [ ] Falls back to current file if no paths specified
- [ ] Can navigate between files
- [ ] Can accept/reject diffs
- [ ] Can apply changes to disk

### Keyboard Shortcuts:

- [ ] `Tab` accepts current diff
- [ ] `Esc` rejects current diff
- [ ] `Cmd+Enter` accepts all
- [ ] `Cmd+Shift+Enter` applies changes

## 🐛 Troubleshooting

### Issue: Composer button doesn't appear

**Check:**

````javascript
// In browser console (when GUI is open)
// Check if multiple code blocks detected
const content = "...your message...";
const matches = content.match(/```/g);
console.log("Code block markers:", matches?.length); // Should be > 2
````

**Fix:**

- Ensure message has at least 2 complete code blocks (4+ ``` markers)
- Check that code blocks are properly formatted

### Issue: Clicking Composer does nothing

**Check:**

1. Open VS Code console: `Help → Toggle Developer Tools → Console`
2. Look for errors related to `composer/openWithFiles`
3. Check if ComposerManager is initialized

**Fix:**

```typescript
// Check in VsCodeMessenger
if (!this.composerManager) {
  console.error("ComposerManager not initialized!");
}
```

### Issue: No files show in Composer

**Check:**

- Are file paths being parsed correctly?
- Check browser console for `fileEdits` array

**Debug:**

```javascript
// Add to onClickComposer in StepContainerPreToolbar
console.log("File edits:", fileEdits);
```

## 📊 Test Cases

### Test Case 1: Basic Multi-File

**Input:** 2 code blocks with explicit file paths

```markdown
\`\`\`typescript:src/a.ts
export const A = 1;
\`\`\`

\`\`\`typescript:src/b.ts
export const B = 2;
\`\`\`
```

**Expected:** Composer opens with 2 files

### Test Case 2: Mixed File Paths

**Input:** Some with paths, some without

```markdown
\`\`\`typescript:src/main.ts
console.log('main');
\`\`\`

\`\`\`typescript
console.log('helper');
\`\`\`
```

**Expected:** First uses path, second falls back to current file

### Test Case 3: Single Code Block

**Input:** Only 1 code block

```markdown
\`\`\`typescript
const x = 1;
\`\`\`
```

**Expected:** No Composer button (use regular Apply)

### Test Case 4: Many Files

**Input:** 5+ code blocks
**Expected:** All files load, UI remains responsive

## 🎯 Success Criteria

✅ Composer button appears automatically for multi-file responses  
✅ One-click opens full preview of all changes  
✅ Can review/accept/reject individual files  
✅ Keyboard shortcuts work  
✅ Apply writes all accepted changes to disk

## 🔄 Quick Reload

After making changes:

```bash
# Rebuild
npm run build

# In VS Code Extension Host window:
Cmd+Shift+P → "Developer: Reload Window"
```

## 📝 Example Prompts for Testing

Try these with your LLM:

1. **"Create a REST API with Express (separate files for server, routes, middleware)"**
2. **"Refactor this authentication code into separate service and controller files"**
3. **"Add TypeScript types - create types.ts and update all existing files"**
4. **"Split this monolithic file into: utils.ts, validators.ts, handlers.ts"**

Each should trigger the Composer button automatically!

---

**Ready to test! 🚀**
