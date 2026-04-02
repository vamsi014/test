import { IDE } from "core";
import {
  ComposerFileChange,
  DiffBlock,
  FileEditRequest,
} from "core/composer/types";
import { myersDiff } from "core/diff/myers";
import { getMarkdownLanguageTagForFile } from "core/util";
import { inferResolvedUriFromRelativePath } from "core/util/ideUtils";
import * as vscode from "vscode";
import {
  VerticalDiffHandler,
  VerticalDiffHandlerOptions,
} from "../diff/vertical/handler";
import {
  VerticalDiffCodeLens,
  VerticalDiffManager,
} from "../diff/vertical/manager";
import { VsCodeWebviewProtocol } from "../webviewProtocol";

/**
 * Manages diffs across multiple files simultaneously for Composer mode
 * Extends the functionality of VerticalDiffManager to handle multi-file scenarios
 */
export class MultiFileDiffManager {
  private fileUriToHandler: Map<string, VerticalDiffHandler> = new Map();
  private fileUriToCodeLens: Map<string, VerticalDiffCodeLens[]> = new Map();
  private fileUriToOriginalContent: Map<string, string> = new Map();
  private fileUriToNewContent: Map<string, string> = new Map();

  constructor(
    private readonly webviewProtocol: VsCodeWebviewProtocol,
    private readonly verticalDiffManager: VerticalDiffManager,
    private readonly ide: IDE,
  ) {}

  /**
   * Prepare composer session with multiple files
   */
  async prepareComposerSession(
    editRequests: FileEditRequest[],
  ): Promise<ComposerFileChange[]> {
    const fileChanges: ComposerFileChange[] = [];

    for (const request of editRequests) {
      try {
        const fileChange = await this.prepareFileChange(request);
        if (fileChange) {
          fileChanges.push(fileChange);
        }
      } catch (error) {
        console.error(`Error preparing file ${request.filepath}:`, error);
      }
    }

    return fileChanges;
  }

  /**
   * Prepare a single file change
   */
  private async prepareFileChange(
    request: FileEditRequest,
  ): Promise<ComposerFileChange | null> {
    const { content: newContent, action } = request;

    const resolvedUri = await this.resolveToFileUri(request.filepath);

    // Read original content (or empty for new files)
    let originalContent = "";
    try {
      if (action !== "create") {
        originalContent = await this.ide.readFile(resolvedUri);
      }
    } catch (error) {
      // File doesn't exist, treat as create
      originalContent = "";
    }

    // Store content for later
    this.fileUriToOriginalContent.set(resolvedUri, originalContent);
    this.fileUriToNewContent.set(resolvedUri, newContent);

    // Compute diffs
    const diffs = this.computeDiffs(originalContent, newContent);

    // Get language
    const language = getMarkdownLanguageTagForFile(resolvedUri);

    return {
      filepath: resolvedUri,
      status: "pending",
      originalContent,
      newContent,
      diffs,
      numDiffs: diffs.length,
      language,
    };
  }

  private async resolveToFileUri(filepath: string): Promise<string> {
    const trimmed = filepath.trim();
    if (trimmed.startsWith("file:")) {
      return trimmed;
    }
    return inferResolvedUriFromRelativePath(trimmed, this.ide);
  }

  /**
   * Compute diff blocks between old and new content (line-based Myers → merge hunks)
   */
  private computeDiffs(
    originalContent: string,
    newContent: string,
  ): DiffBlock[] {
    const diffLines = myersDiff(originalContent, newContent);
    const diffBlocks: DiffBlock[] = [];
    let oldLine = 1;
    let i = 0;

    while (i < diffLines.length) {
      if (diffLines[i].type === "same") {
        oldLine++;
        i++;
        continue;
      }

      const oldChunk: string[] = [];
      const newChunk: string[] = [];
      const blockStart = oldLine;

      while (i < diffLines.length && diffLines[i].type === "old") {
        oldChunk.push(diffLines[i].line);
        oldLine++;
        i++;
      }
      while (i < diffLines.length && diffLines[i].type === "new") {
        newChunk.push(diffLines[i].line);
        i++;
      }

      if (oldChunk.length === 0 && newChunk.length === 0) {
        continue;
      }

      diffBlocks.push(
        this.finalizeDiffBlock({
          id: `diff-${diffBlocks.length}-${blockStart}`,
          startLine: blockStart,
          oldLines: oldChunk,
          newLines: newChunk,
          status: "pending",
        }),
      );
    }

    return diffBlocks;
  }

  /**
   * Finalize a diff block by determining its type
   */
  private finalizeDiffBlock(block: Partial<DiffBlock>): DiffBlock {
    const oldLineCount = block.oldLines?.length || 0;
    const newLineCount = block.newLines?.length || 0;

    let type: DiffBlock["type"];
    if (oldLineCount === 0 && newLineCount > 0) {
      type = "insert";
    } else if (oldLineCount > 0 && newLineCount === 0) {
      type = "delete";
    } else {
      type = "modify";
    }

    const span = Math.max(oldLineCount, newLineCount, 1);

    return {
      id: block.id!,
      startLine: block.startLine!,
      endLine: block.startLine! + span - 1,
      type,
      oldLines: block.oldLines || [],
      newLines: block.newLines || [],
      status: block.status!,
    };
  }

  /**
   * Apply accepted changes to files
   */
  async applyAcceptedChanges(
    files: ComposerFileChange[],
  ): Promise<{ success: boolean; errors: string[] }> {
    const errors: string[] = [];

    for (const file of files) {
      try {
        // Only apply files with at least one accepted diff
        const hasAcceptedDiffs = file.diffs.some(
          (d) => d.status === "accepted",
        );

        if (!hasAcceptedDiffs) {
          continue;
        }

        // Reconstruct content with accepted changes
        const finalContent = this.reconstructContent(file);

        // Write to file
        await this.ide.writeFile(file.filepath, finalContent);
        await this.ide.openFile(file.filepath);
        await this.ide.saveFile(file.filepath);

        // Notify success
        await this.webviewProtocol.request("composer/fileApplied", {
          fileUri: file.filepath,
          success: true,
        });
      } catch (error) {
        const errorMsg = `Failed to apply changes to ${file.filepath}: ${error}`;
        errors.push(errorMsg);
        console.error(errorMsg);

        await this.webviewProtocol.request("composer/fileApplied", {
          fileUri: file.filepath,
          success: false,
          error: errorMsg,
        });
      }
    }

    return {
      success: errors.length === 0,
      errors,
    };
  }

  /**
   * Reconstruct file content with accepted diffs
   */
  private reconstructContent(file: ComposerFileChange): string {
    const originalLines = file.originalContent.split("\n");
    const result: string[] = [];

    let currentLine = 0;

    for (const diff of file.diffs) {
      // Add unchanged lines before this diff
      while (currentLine < diff.startLine - 1) {
        result.push(originalLines[currentLine]);
        currentLine++;
      }

      // Handle the diff based on status
      if (diff.status === "accepted") {
        // Use new lines
        result.push(...diff.newLines);
        // Skip old lines
        currentLine += diff.oldLines.length;
      } else {
        // Keep original lines (rejected or pending)
        const linesToKeep = diff.oldLines.length;
        for (
          let i = 0;
          i < linesToKeep && currentLine < originalLines.length;
          i++
        ) {
          result.push(originalLines[currentLine]);
          currentLine++;
        }
      }
    }

    // Add remaining lines
    while (currentLine < originalLines.length) {
      result.push(originalLines[currentLine]);
      currentLine++;
    }

    return result.join("\n");
  }

  /**
   * Show decorations in editor for a specific file
   */
  async showDecorationsForFile(
    fileUri: string,
    diffs: DiffBlock[],
  ): Promise<void> {
    // Open the file in editor
    const doc = await vscode.workspace.openTextDocument(
      vscode.Uri.parse(fileUri),
    );
    const editor = await vscode.window.showTextDocument(doc);

    // TODO: Apply decorations using VerticalDiffHandler
    // This would integrate with the existing decoration system
  }

  /**
   * Clear all handlers and cleanup
   */
  clear(): void {
    this.fileUriToHandler.forEach((handler) => handler.clear(false));
    this.fileUriToHandler.clear();
    this.fileUriToCodeLens.clear();
    this.fileUriToOriginalContent.clear();
    this.fileUriToNewContent.clear();
  }

  /**
   * Get handler for a specific file
   */
  getHandlerForFile(fileUri: string): VerticalDiffHandler | undefined {
    return this.fileUriToHandler.get(fileUri);
  }
}
