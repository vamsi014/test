# Composer Mode Architecture - Cursor-like Editing Experience

## Overview

Composer mode brings a Cursor-like editing experience to Stickybit, enabling seamless multi-file code creation, editing, and updating with preview-first workflow.

## Design Goals

1. **Multi-file editing**: Review and apply changes across multiple files simultaneously
2. **Preview-first**: Show all changes before applying any modifications
3. **Keyboard-driven**: Tab to accept, Esc to reject, arrows to navigate
4. **Auto-apply mode**: Optional automatic application of changes
5. **Better UX**: Less friction between LLM suggestion and code application

---

## Architecture Components

### 1. Composer Panel (React UI)

**Location**: `gui/src/components/composer/`

**Components**:

- `ComposerPanel.tsx` - Main container
- `FileTreeView.tsx` - Shows all files with pending changes
- `MultiFileDiffViewer.tsx` - Split view showing diffs
- `DiffNavigator.tsx` - Navigation controls (prev/next diff)
- `ActionBar.tsx` - Accept All, Reject All, Apply buttons
- `FileChangePreview.tsx` - Individual file diff preview

**State Management**:

```typescript
interface ComposerState {
  isOpen: boolean;
  files: ComposerFileChange[];
  currentFileIndex: number;
  currentDiffIndex: number;
  mode: "preview" | "applying" | "idle";
  autoApply: boolean;
}

interface ComposerFileChange {
  filepath: string;
  status: "pending" | "accepted" | "rejected";
  originalContent: string;
  newContent: string;
  diffs: DiffBlock[];
  numDiffs: number;
}

interface DiffBlock {
  id: string;
  startLine: number;
  endLine: number;
  type: "insert" | "delete" | "modify";
  oldLines: string[];
  newLines: string[];
  status: "pending" | "accepted" | "rejected";
}
```

### 2. Composer Manager (VS Code Extension)

**Location**: `extensions/vscode/src/composer/`

**Files**:

- `ComposerManager.ts` - Main orchestrator
- `MultiFileDiffManager.ts` - Manages diffs across files
- `ComposerWebviewProvider.ts` - Webview panel provider
- `ComposerDecorationManager.ts` - Handles editor decorations
- `ComposerKeyboardHandler.ts` - Keyboard shortcuts

**ComposerManager API**:

```typescript
class ComposerManager {
  // Open composer with files
  async openComposer(files: FileEdit[]): Promise<void>;

  // Add more files to current session
  async addFiles(files: FileEdit[]): Promise<void>;

  // Accept single diff block
  async acceptDiff(fileUri: string, diffId: string): Promise<void>;

  // Reject single diff block
  async rejectDiff(fileUri: string, diffId: string): Promise<void>;

  // Accept all changes in file
  async acceptFile(fileUri: string): Promise<void>;

  // Reject all changes in file
  async rejectFile(fileUri: string): Promise<void>;

  // Accept all changes across all files
  async acceptAll(): Promise<void>;

  // Reject all changes across all files
  async rejectAll(): Promise<void>;

  // Apply accepted changes to disk
  async applyChanges(): Promise<void>;

  // Navigate between diffs
  async navigateToNextDiff(): Promise<void>;
  async navigateToPrevDiff(): Promise<void>;

  // Close composer
  async closeComposer(): Promise<void>;
}
```

### 3. Protocol Messages

**Location**: `core/protocol/ideWebview.ts`

**New Messages (IDE → Webview)**:

```typescript
export interface ToWebviewFromIdeProtocol {
  // ... existing messages

  // Composer messages
  "composer/open": [ComposerOpenPayload, void];
  "composer/updateState": [ComposerState, void];
  "composer/diffAccepted": [DiffAcceptedPayload, void];
  "composer/diffRejected": [DiffRejectedPayload, void];
  "composer/fileApplied": [FileAppliedPayload, void];
  "composer/closed": [void, void];
}

export interface ComposerOpenPayload {
  files: ComposerFileChange[];
  mode: "edit" | "create" | "mixed";
}

export interface DiffAcceptedPayload {
  fileUri: string;
  diffId: string;
}

export interface DiffRejectedPayload {
  fileUri: string;
  diffId: string;
}

export interface FileAppliedPayload {
  fileUri: string;
  success: boolean;
  error?: string;
}
```

**New Messages (Webview → IDE)**:

```typescript
export interface ToIdeFromWebviewProtocol {
  // ... existing messages

  // Composer actions
  "composer/acceptDiff": [AcceptDiffPayload, void];
  "composer/rejectDiff": [RejectDiffPayload, void];
  "composer/acceptFile": [string, void]; // fileUri
  "composer/rejectFile": [string, void]; // fileUri
  "composer/acceptAll": [void, void];
  "composer/rejectAll": [void, void];
  "composer/applyChanges": [void, void];
  "composer/navigateNext": [void, void];
  "composer/navigatePrev": [void, void];
  "composer/close": [void, void];
}

export interface AcceptDiffPayload {
  fileUri: string;
  diffId: string;
}

export interface RejectDiffPayload {
  fileUri: string;
  diffId: string;
}
```

### 4. Integration with Existing Apply Flow

**Modified Files**:

- `extensions/vscode/src/apply/ApplyManager.ts`
- `gui/src/components/StepContainerPreToolbar/index.tsx`

**Flow Change**:

```
Before (Current):
Chat → Apply button → VerticalDiffManager → Accept/Reject → Save

After (Composer):
Chat → "Edit in Composer" button → ComposerManager → Preview all → Accept/Reject → Apply All → Save
```

**Two Modes**:

1. **Quick Apply** (existing): Single file, apply immediately with decorations
2. **Composer Mode** (new): Multiple files or complex edits, preview first

**Decision Logic**:

```typescript
if (isMultiFileEdit || userPreference === 'composer') {
  await composerManager.openComposer(files);
} else {
  await applyManager.applyToFile(...); // existing flow
}
```

### 5. Keyboard Shortcuts

**Location**: `extensions/vscode/package.json` (keybindings section)

**Shortcuts**:

```json
{
  "key": "tab",
  "command": "continue.composer.acceptCurrentDiff",
  "when": "continue.composerActive && continue.composerFocused"
},
{
  "key": "escape",
  "command": "continue.composer.rejectCurrentDiff",
  "when": "continue.composerActive && continue.composerFocused"
},
{
  "key": "cmd+enter",
  "command": "continue.composer.acceptAll",
  "when": "continue.composerActive"
},
{
  "key": "cmd+shift+enter",
  "command": "continue.composer.applyChanges",
  "when": "continue.composerActive"
},
{
  "key": "cmd+k cmd+n",
  "command": "continue.composer.navigateNext",
  "when": "continue.composerActive"
},
{
  "key": "cmd+k cmd+p",
  "command": "continue.composer.navigatePrev",
  "when": "continue.composerActive"
}
```

### 6. Auto-Apply Mode

**Location**: `extensions/vscode/package.json` (settings)

**Settings**:

```json
{
  "continue.composer.autoApply": {
    "type": "boolean",
    "default": false,
    "description": "Automatically apply LLM suggestions without manual review"
  },
  "continue.composer.autoApplyDelay": {
    "type": "number",
    "default": 2000,
    "description": "Delay in ms before auto-applying (allows user to review)"
  },
  "continue.composer.preferComposer": {
    "type": "boolean",
    "default": true,
    "description": "Use Composer mode for all edits (not just multi-file)"
  }
}
```

**Implementation**:

- When `autoApply` is enabled, show countdown timer (2s)
- User can cancel during countdown
- After timer expires, automatically accept and apply changes
- Safety: Never auto-apply destructive operations (file deletions)

### 7. VS Code Commands

**Location**: `extensions/vscode/src/commands.ts`

**New Commands**:

```typescript
// Open composer
vscode.commands.registerCommand('continue.composer.open', ...)

// Accept/reject actions
vscode.commands.registerCommand('continue.composer.acceptCurrentDiff', ...)
vscode.commands.registerCommand('continue.composer.rejectCurrentDiff', ...)
vscode.commands.registerCommand('continue.composer.acceptFile', ...)
vscode.commands.registerCommand('continue.composer.rejectFile', ...)
vscode.commands.registerCommand('continue.composer.acceptAll', ...)
vscode.commands.registerCommand('continue.composer.rejectAll', ...)

// Apply changes
vscode.commands.registerCommand('continue.composer.applyChanges', ...)

// Navigation
vscode.commands.registerCommand('continue.composer.navigateNext', ...)
vscode.commands.registerCommand('continue.composer.navigatePrev', ...)

// Close
vscode.commands.registerCommand('continue.composer.close', ...)
```

### 8. UI Entry Points

**Chat Interface**:

- Replace "Apply" button with "Edit in Composer" for multi-line code blocks
- Keep "Apply" for single-line or simple changes

**Command Palette**:

- "Stickybit: Open Composer"
- "Stickybit: Accept All Changes"
- "Stickybit: Reject All Changes"

**Activity Bar**:

- New Composer icon (next to Continue icon)
- Badge shows number of pending changes

**Editor Title Bar**:

- "Open in Composer" button when viewing file with suggested changes

---

## Implementation Phases

### Phase 1: Core Infrastructure

1. Create `ComposerManager.ts` with basic file tracking
2. Add protocol messages to `ideWebview.ts`
3. Create basic `ComposerPanel.tsx` React component
4. Register VS Code commands

### Phase 2: Diff Management

1. Implement `MultiFileDiffManager.ts`
2. Build diff computation for multiple files
3. Add decoration management
4. Integrate with existing `VerticalDiffHandler`

### Phase 3: UI Components

1. Build `FileTreeView.tsx`
2. Create `MultiFileDiffViewer.tsx`
3. Add `DiffNavigator.tsx`
4. Implement `ActionBar.tsx`

### Phase 4: Keyboard & Navigation

1. Register keybindings
2. Implement keyboard handlers
3. Add diff navigation logic
4. Test keyboard-only workflow

### Phase 5: Auto-Apply Mode

1. Add settings to `package.json`
2. Implement countdown timer UI
3. Add auto-apply logic with safety checks
4. Test with various scenarios

### Phase 6: Integration & Polish

1. Update chat UI to trigger Composer
2. Add Activity Bar entry
3. Implement state persistence
4. Add telemetry/analytics
5. Write documentation

---

## File Structure

```
continue/
├── core/
│   ├── protocol/
│   │   └── ideWebview.ts (+ composer messages)
│   └── composer/
│       ├── types.ts (shared types)
│       └── diffCompute.ts (diff logic)
├── extensions/vscode/
│   └── src/
│       ├── composer/
│       │   ├── ComposerManager.ts
│       │   ├── MultiFileDiffManager.ts
│       │   ├── ComposerWebviewProvider.ts
│       │   ├── ComposerDecorationManager.ts
│       │   └── ComposerKeyboardHandler.ts
│       ├── commands.ts (+ composer commands)
│       └── package.json (+ settings, keybindings)
└── gui/
    └── src/
        ├── components/
        │   └── composer/
        │       ├── ComposerPanel.tsx
        │       ├── FileTreeView.tsx
        │       ├── MultiFileDiffViewer.tsx
        │       ├── DiffNavigator.tsx
        │       ├── ActionBar.tsx
        │       └── FileChangePreview.tsx
        ├── redux/
        │   └── slices/
        │       └── composerSlice.ts
        └── pages/
            └── composer/
                └── index.tsx
```

---

## Success Metrics

1. **User can preview all file changes before applying**
2. **Keyboard shortcuts work for accept/reject**
3. **Multi-file edits show in unified view**
4. **Auto-apply mode works with countdown**
5. **Zero data loss (can revert any change)**
6. **Performance: <100ms to open composer with 10 files**

---

## Next Steps

1. Start with Task #2: Create basic Composer UI panel
2. Move to Task #3: Implement multi-file diff manager
3. Continue through remaining tasks sequentially
