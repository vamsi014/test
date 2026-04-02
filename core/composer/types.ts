/**
 * Composer Mode Types - Cursor-like editing experience
 * Shared between core, extension, and GUI
 */

export type DiffBlockType = "insert" | "delete" | "modify";
export type DiffBlockStatus = "pending" | "accepted" | "rejected";
export type FileChangeStatus = "pending" | "accepted" | "rejected" | "partial";
export type ComposerMode = "preview" | "applying" | "idle" | "error";

/**
 * Represents a single diff block within a file
 */
export interface DiffBlock {
  id: string;
  startLine: number;
  endLine: number;
  type: DiffBlockType;
  oldLines: string[];
  newLines: string[];
  status: DiffBlockStatus;
}

/**
 * Represents all changes to a single file
 */
export interface ComposerFileChange {
  filepath: string;
  status: FileChangeStatus;
  originalContent: string;
  newContent: string;
  diffs: DiffBlock[];
  numDiffs: number;
  language?: string;
}

/**
 * Overall composer state
 */
export interface ComposerState {
  isOpen: boolean;
  files: ComposerFileChange[];
  currentFileIndex: number;
  currentDiffIndex: number;
  mode: ComposerMode;
  autoApply: boolean;
  autoApplyCountdown?: number;
  error?: string;
}

/**
 * Payload for opening composer
 */
export interface ComposerOpenPayload {
  files: ComposerFileChange[];
  editMode: "edit" | "create" | "mixed";
}

/**
 * Payload for diff actions
 */
export interface DiffActionPayload {
  fileUri: string;
  diffId: string;
}

/**
 * Payload for file applied result
 */
export interface FileAppliedPayload {
  fileUri: string;
  success: boolean;
  error?: string;
}

/**
 * File edit request from LLM
 */
export interface FileEditRequest {
  filepath: string;
  content: string;
  action: "create" | "edit" | "delete";
  description?: string;
}
