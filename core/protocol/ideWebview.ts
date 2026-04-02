import { ToIdeFromWebviewOrCoreProtocol } from "./ide";
import { ToWebviewFromIdeOrCoreProtocol } from "./webview";

import {
  AcceptOrRejectDiffPayload,
  AddToChatPayload,
  ApplyState,
  ApplyToFilePayload,
  ContextItemWithId,
  HighlightedCodePayload,
  MessageContent,
  RangeInFile,
  RangeInFileWithContents,
  SetCodeToEditPayload,
  ShowFilePayload,
} from "../";

import {
  ComposerFileChange,
  ComposerOpenPayload,
  ComposerState,
  DiffActionPayload,
  FileAppliedPayload,
} from "../composer/types";

export type StickybitGoogleSignInResult = {
  status: "approved" | "denied";
  email?: string;
  reason?: string;
};

export type StickybitAuthStatus = {
  approved: boolean;
  email?: string;
  /** When false, user may have skipped gate via settings */
  gateEnabled: boolean;
  /** True when `continue.stickybitGoogleClientId` is set (required for OAuth) */
  googleOAuthClientConfigured: boolean;
};

export type ToIdeFromWebviewProtocol = ToIdeFromWebviewOrCoreProtocol & {
  openUrl: [string, void];
  applyToFile: [ApplyToFilePayload, void];
  overwriteFile: [{ filepath: string; prevFileContent: string | null }, void];
  showTutorial: [undefined, void];
  showFile: [ShowFilePayload, void];
  toggleDevTools: [undefined, void];
  reloadWindow: [undefined, void];
  focusEditor: [undefined, void];
  toggleFullScreen: [{ newWindow?: boolean } | undefined, void];
  insertAtCursor: [{ text: string }, void];
  copyText: [{ text: string }, void];
  "jetbrains/isOSREnabled": [undefined, boolean];
  "jetbrains/onLoad": [
    undefined,
    {
      windowId: string;
      serverUrl: string;
      workspacePaths: string[];
      vscMachineId: string;
      vscMediaUrl: string;
    },
  ];
  "jetbrains/getColors": [undefined, Record<string, string | null | undefined>];
  "vscode/openMoveRightMarkdown": [undefined, void];
  acceptDiff: [AcceptOrRejectDiffPayload, void];
  rejectDiff: [AcceptOrRejectDiffPayload, void];
  "edit/sendPrompt": [
    {
      prompt: MessageContent;
      range: RangeInFileWithContents;
    },
    string | undefined,
  ];
  "edit/addCurrentSelection": [undefined, void];
  "edit/clearDecorations": [undefined, void];
  "session/share": [{ sessionId: string }, void];
  createBackgroundAgent: [
    {
      content: MessageContent;
      contextItems: ContextItemWithId[];
      selectedCode: RangeInFile[];
      organizationId?: string;
      agent?: string;
    },
    void,
  ];
  listBackgroundAgents: [
    { organizationId?: string; limit?: number },
    {
      agents: Array<{
        id: string;
        name: string | null;
        status: string;
        repoUrl: string;
        createdAt: string;
        metadata?: {
          github_repo?: string;
        };
      }>;
      totalCount: number;
    },
  ];
  openAgentLocally: [
    {
      agentSessionId: string;
    },
    void,
  ];

  /** SN15 Stickybit: Google sign-in restricted to @sn15.ai (VS Code handler) */
  "stickybit/getAuthStatus": [undefined, StickybitAuthStatus];
  "stickybit/googleSignIn": [undefined, StickybitGoogleSignInResult];
  "stickybit/signOut": [undefined, void];
  /** Opens Settings UI focused on the Google OAuth Client ID field */
  "stickybit/openGoogleOAuthSettings": [undefined, void];

  /** Composer mode - Cursor-like editing experience */
  "composer/openWithFiles": [{ files: any[] }, void];
  "composer/acceptDiff": [DiffActionPayload, void];
  "composer/rejectDiff": [DiffActionPayload, void];
  "composer/acceptFile": [string, void]; // fileUri
  "composer/rejectFile": [string, void]; // fileUri
  "composer/acceptAll": [undefined, void];
  "composer/rejectAll": [undefined, void];
  "composer/applyChanges": [undefined, void];
  "composer/navigateNext": [undefined, void];
  "composer/navigatePrev": [undefined, void];
  "composer/close": [undefined, void];
};

export type ToWebviewFromIdeProtocol = ToWebviewFromIdeOrCoreProtocol & {
  setInactive: [undefined, void];
  newSessionWithPrompt: [{ prompt: string }, void];
  userInput: [{ input: string }, void];
  focusContinueInput: [undefined, void];
  focusContinueInputWithoutClear: [undefined, void];
  focusContinueInputWithNewSession: [undefined, void];
  highlightedCode: [HighlightedCodePayload, void];
  setCodeToEdit: [SetCodeToEditPayload, void];
  navigateTo: [{ path: string; toggle?: boolean }, void];
  addModel: [undefined, void];

  focusContinueSessionId: [{ sessionId: string | undefined }, void];
  newSession: [undefined, void];
  loadAgentSession: [{ session: any }, void];
  setTheme: [{ theme: any }, void];
  setColors: [{ [key: string]: string }, void];
  "jetbrains/editorInsetRefresh": [undefined, void];
  "jetbrains/isOSREnabled": [boolean, void];
  setupApiKey: [undefined, void];
  setupLocalConfig: [undefined, void];
  incrementFtc: [undefined, void];
  openOnboardingCard: [undefined, void];
  applyCodeFromChat: [undefined, void];
  /** IDE notifies webview to re-check auth (e.g. after palette sign-in) */
  "stickybit/refreshAuth": [undefined, void];
  updateApplyState: [ApplyState, void];
  exitEditMode: [undefined, void];
  focusEdit: [undefined, void];
  generateRule: [undefined, void];
  addToChat: [AddToChatPayload, void];

  /** Composer mode messages from IDE to Webview */
  "composer/open": [ComposerOpenPayload, void];
  "composer/updateState": [ComposerState, void];
  "composer/diffAccepted": [DiffActionPayload, void];
  "composer/diffRejected": [DiffActionPayload, void];
  "composer/fileApplied": [FileAppliedPayload, void];
  "composer/closed": [undefined, void];
};
