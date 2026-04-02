import { IDE } from "core";
import {
  ComposerFileChange,
  DiffActionPayload,
  FileEditRequest,
} from "core/composer/types";
import * as vscode from "vscode";
import { VerticalDiffManager } from "../diff/vertical/manager";
import { VsCodeWebviewProtocol } from "../webviewProtocol";
import { MultiFileDiffManager } from "./MultiFileDiffManager";

/**
 * Main orchestrator for Composer mode - Cursor-like editing experience
 * Manages the lifecycle of multi-file editing sessions
 */
export class ComposerManager {
  private multiFileDiffManager: MultiFileDiffManager;
  private isComposerOpen: boolean = false;
  private currentFiles: ComposerFileChange[] = [];

  constructor(
    private readonly webviewProtocol: VsCodeWebviewProtocol,
    private readonly verticalDiffManager: VerticalDiffManager,
    private readonly ide: IDE,
  ) {
    this.multiFileDiffManager = new MultiFileDiffManager(
      webviewProtocol,
      verticalDiffManager,
      ide,
    );

    this.registerMessageHandlers();
  }

  /**
   * Register message handlers for composer actions
   */
  private registerMessageHandlers(): void {
    // Accept single diff
    this.webviewProtocol.on(
      "composer/acceptDiff",
      async (payload: DiffActionPayload) => {
        await this.acceptDiff(payload.fileUri, payload.diffId);
      },
    );

    // Reject single diff
    this.webviewProtocol.on(
      "composer/rejectDiff",
      async (payload: DiffActionPayload) => {
        await this.rejectDiff(payload.fileUri, payload.diffId);
      },
    );

    // Accept all diffs in a file
    this.webviewProtocol.on("composer/acceptFile", async (fileUri: string) => {
      await this.acceptFile(fileUri);
    });

    // Reject all diffs in a file
    this.webviewProtocol.on("composer/rejectFile", async (fileUri: string) => {
      await this.rejectFile(fileUri);
    });

    // Accept all diffs across all files
    this.webviewProtocol.on("composer/acceptAll", async () => {
      await this.acceptAll();
    });

    // Reject all diffs across all files
    this.webviewProtocol.on("composer/rejectAll", async () => {
      await this.rejectAll();
    });

    // Apply accepted changes to disk
    this.webviewProtocol.on("composer/applyChanges", async () => {
      await this.applyChanges();
    });

    // Navigate to next diff
    this.webviewProtocol.on("composer/navigateNext", async () => {
      // Navigation is handled in the GUI via Redux
    });

    // Navigate to previous diff
    this.webviewProtocol.on("composer/navigatePrev", async () => {
      // Navigation is handled in the GUI via Redux
    });

    // Close composer
    this.webviewProtocol.on("composer/close", async () => {
      await this.closeComposer();
    });
  }

  /**
   * Open composer with file edit requests
   */
  async openComposer(editRequests: FileEditRequest[]): Promise<void> {
    try {
      // Set context for keybindings
      await vscode.commands.executeCommand(
        "setContext",
        "continue.composerActive",
        true,
      );

      // Prepare file changes
      const fileChanges =
        await this.multiFileDiffManager.prepareComposerSession(editRequests);

      this.currentFiles = fileChanges;
      this.isComposerOpen = true;

      // Send to webview
      await this.webviewProtocol.request("composer/open", {
        files: fileChanges,
        editMode:
          editRequests.length === 1
            ? editRequests[0].action
            : ("mixed" as const),
      });

      // Show notification
      vscode.window.showInformationMessage(
        `Composer: ${fileChanges.length} file(s) ready for review`,
      );
    } catch (error) {
      console.error("Error opening composer:", error);
      vscode.window.showErrorMessage(`Failed to open composer: ${error}`);
    }
  }

  /**
   * Accept a single diff block
   */
  async acceptDiff(fileUri: string, diffId: string): Promise<void> {
    const file = this.currentFiles.find((f) => f.filepath === fileUri);
    if (!file) return;

    const diff = file.diffs.find((d) => d.id === diffId);
    if (!diff) return;

    diff.status = "accepted";
    this.updateFileStatus(file);

    // Notify webview
    await this.webviewProtocol.request("composer/diffAccepted", {
      fileUri,
      diffId,
    });
  }

  /**
   * Reject a single diff block
   */
  async rejectDiff(fileUri: string, diffId: string): Promise<void> {
    const file = this.currentFiles.find((f) => f.filepath === fileUri);
    if (!file) return;

    const diff = file.diffs.find((d) => d.id === diffId);
    if (!diff) return;

    diff.status = "rejected";
    this.updateFileStatus(file);

    // Notify webview
    await this.webviewProtocol.request("composer/diffRejected", {
      fileUri,
      diffId,
    });
  }

  /**
   * Accept all diffs in a file
   */
  async acceptFile(fileUri: string): Promise<void> {
    const file = this.currentFiles.find((f) => f.filepath === fileUri);
    if (!file) return;

    file.diffs.forEach((diff) => {
      diff.status = "accepted";
    });
    file.status = "accepted";

    // Update webview state (handled by Redux in GUI)
  }

  /**
   * Reject all diffs in a file
   */
  async rejectFile(fileUri: string): Promise<void> {
    const file = this.currentFiles.find((f) => f.filepath === fileUri);
    if (!file) return;

    file.diffs.forEach((diff) => {
      diff.status = "rejected";
    });
    file.status = "rejected";

    // Update webview state (handled by Redux in GUI)
  }

  /**
   * Accept all diffs across all files
   */
  async acceptAll(): Promise<void> {
    this.currentFiles.forEach((file) => {
      file.diffs.forEach((diff) => {
        diff.status = "accepted";
      });
      file.status = "accepted";
    });

    // Update webview state (handled by Redux in GUI)
  }

  /**
   * Reject all diffs across all files
   */
  async rejectAll(): Promise<void> {
    this.currentFiles.forEach((file) => {
      file.diffs.forEach((diff) => {
        diff.status = "rejected";
      });
      file.status = "rejected";
    });

    // Update webview state (handled by Redux in GUI)
  }

  /**
   * Apply accepted changes to disk
   */
  async applyChanges(): Promise<void> {
    try {
      // Set mode to applying
      await this.webviewProtocol.request("composer/updateState", {
        isOpen: true,
        files: this.currentFiles,
        currentFileIndex: 0,
        currentDiffIndex: 0,
        mode: "applying" as const,
        autoApply: false,
      });

      // Apply changes
      const result = await this.multiFileDiffManager.applyAcceptedChanges(
        this.currentFiles,
      );

      if (result.success) {
        vscode.window.showInformationMessage(
          `Successfully applied changes to ${this.currentFiles.length} file(s)`,
        );

        // Close composer after successful apply
        await this.closeComposer();
      } else {
        // Show errors
        const errorMessage = `Failed to apply some changes:\n${result.errors.join("\n")}`;
        vscode.window.showErrorMessage(errorMessage);

        // Set error mode
        await this.webviewProtocol.request("composer/updateState", {
          isOpen: true,
          files: this.currentFiles,
          currentFileIndex: 0,
          currentDiffIndex: 0,
          mode: "error" as const,
          autoApply: false,
          error: result.errors.join("\n"),
        });
      }
    } catch (error) {
      console.error("Error applying changes:", error);
      vscode.window.showErrorMessage(`Failed to apply changes: ${error}`);
    }
  }

  /**
   * Close composer and cleanup
   */
  async closeComposer(): Promise<void> {
    this.isComposerOpen = false;
    this.currentFiles = [];
    this.multiFileDiffManager.clear();

    // Clear context
    await vscode.commands.executeCommand(
      "setContext",
      "continue.composerActive",
      false,
    );

    // Notify webview
    await this.webviewProtocol.request("composer/closed", undefined);
  }

  /**
   * Update file status based on diff statuses
   */
  private updateFileStatus(file: ComposerFileChange): void {
    const statuses = file.diffs.map((d) => d.status);
    const allAccepted = statuses.every((s) => s === "accepted");
    const allRejected = statuses.every((s) => s === "rejected");
    const allPending = statuses.every((s) => s === "pending");

    if (allAccepted) {
      file.status = "accepted";
    } else if (allRejected) {
      file.status = "rejected";
    } else if (allPending) {
      file.status = "pending";
    } else {
      file.status = "partial";
    }
  }

  /**
   * Check if composer is currently open
   */
  isOpen(): boolean {
    return this.isComposerOpen;
  }

  /**
   * Get current files in composer
   */
  getCurrentFiles(): ComposerFileChange[] {
    return this.currentFiles;
  }
}
