import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  ComposerFileChange,
  ComposerMode,
  ComposerState,
  DiffBlock,
  DiffBlockStatus,
  FileChangeStatus,
} from "core/composer/types";

const DEFAULT_COMPOSER_STATE: ComposerState = {
  isOpen: false,
  files: [],
  currentFileIndex: 0,
  currentDiffIndex: 0,
  mode: "idle",
  autoApply: false,
};

export const composerSlice = createSlice({
  name: "composer",
  initialState: DEFAULT_COMPOSER_STATE,
  reducers: {
    openComposer: (state, action: PayloadAction<ComposerFileChange[]>) => {
      state.isOpen = true;
      state.files = action.payload;
      state.currentFileIndex = 0;
      state.currentDiffIndex = 0;
      state.mode = "preview";
      state.error = undefined;
    },

    closeComposer: (state) => {
      state.isOpen = false;
      state.files = [];
      state.currentFileIndex = 0;
      state.currentDiffIndex = 0;
      state.mode = "idle";
      state.autoApplyCountdown = undefined;
      state.error = undefined;
    },

    setComposerMode: (state, action: PayloadAction<ComposerMode>) => {
      state.mode = action.payload;
    },

    setCurrentFileIndex: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.files.length) {
        state.currentFileIndex = action.payload;
        state.currentDiffIndex = 0;
      }
    },

    setCurrentDiffIndex: (state, action: PayloadAction<number>) => {
      const currentFile = state.files[state.currentFileIndex];
      if (
        currentFile &&
        action.payload >= 0 &&
        action.payload < currentFile.diffs.length
      ) {
        state.currentDiffIndex = action.payload;
      }
    },

    navigateToNextDiff: (state) => {
      const currentFile = state.files[state.currentFileIndex];
      if (!currentFile) return;

      // Try to navigate within current file
      if (state.currentDiffIndex < currentFile.diffs.length - 1) {
        state.currentDiffIndex++;
      } else {
        // Move to next file
        if (state.currentFileIndex < state.files.length - 1) {
          state.currentFileIndex++;
          state.currentDiffIndex = 0;
        }
      }
    },

    navigateToPrevDiff: (state) => {
      // Try to navigate within current file
      if (state.currentDiffIndex > 0) {
        state.currentDiffIndex--;
      } else {
        // Move to previous file
        if (state.currentFileIndex > 0) {
          state.currentFileIndex--;
          const prevFile = state.files[state.currentFileIndex];
          state.currentDiffIndex = prevFile ? prevFile.diffs.length - 1 : 0;
        }
      }
    },

    updateDiffStatus: (
      state,
      action: PayloadAction<{
        fileUri: string;
        diffId: string;
        status: DiffBlockStatus;
      }>,
    ) => {
      const file = state.files.find(
        (f) => f.filepath === action.payload.fileUri,
      );
      if (!file) return;

      const diff = file.diffs.find((d) => d.id === action.payload.diffId);
      if (diff) {
        diff.status = action.payload.status;
        updateFileStatus(file);
      }
    },

    acceptDiff: (
      state,
      action: PayloadAction<{ fileUri: string; diffId: string }>,
    ) => {
      const file = state.files.find(
        (f) => f.filepath === action.payload.fileUri,
      );
      if (!file) return;

      const diff = file.diffs.find((d) => d.id === action.payload.diffId);
      if (diff) {
        diff.status = "accepted";
        updateFileStatus(file);
      }
    },

    rejectDiff: (
      state,
      action: PayloadAction<{ fileUri: string; diffId: string }>,
    ) => {
      const file = state.files.find(
        (f) => f.filepath === action.payload.fileUri,
      );
      if (!file) return;

      const diff = file.diffs.find((d) => d.id === action.payload.diffId);
      if (diff) {
        diff.status = "rejected";
        updateFileStatus(file);
      }
    },

    acceptFile: (state, action: PayloadAction<string>) => {
      const file = state.files.find((f) => f.filepath === action.payload);
      if (!file) return;

      file.diffs.forEach((diff) => {
        diff.status = "accepted";
      });
      file.status = "accepted";
    },

    rejectFile: (state, action: PayloadAction<string>) => {
      const file = state.files.find((f) => f.filepath === action.payload);
      if (!file) return;

      file.diffs.forEach((diff) => {
        diff.status = "rejected";
      });
      file.status = "rejected";
    },

    acceptAll: (state) => {
      state.files.forEach((file) => {
        file.diffs.forEach((diff) => {
          diff.status = "accepted";
        });
        file.status = "accepted";
      });
    },

    rejectAll: (state) => {
      state.files.forEach((file) => {
        file.diffs.forEach((diff) => {
          diff.status = "rejected";
        });
        file.status = "rejected";
      });
    },

    setAutoApply: (state, action: PayloadAction<boolean>) => {
      state.autoApply = action.payload;
    },

    setAutoApplyCountdown: (
      state,
      action: PayloadAction<number | undefined>,
    ) => {
      state.autoApplyCountdown = action.payload;
    },

    setComposerError: (state, action: PayloadAction<string | undefined>) => {
      state.error = action.payload;
      if (action.payload) {
        state.mode = "error";
      }
    },

    updateFileContent: (
      state,
      action: PayloadAction<{ fileUri: string; content: string }>,
    ) => {
      const file = state.files.find(
        (f) => f.filepath === action.payload.fileUri,
      );
      if (file) {
        file.newContent = action.payload.content;
      }
    },
  },
});

/**
 * Helper to update file status based on diff statuses
 */
function updateFileStatus(file: ComposerFileChange): void {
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

export const {
  openComposer,
  closeComposer,
  setComposerMode,
  setCurrentFileIndex,
  setCurrentDiffIndex,
  navigateToNextDiff,
  navigateToPrevDiff,
  updateDiffStatus,
  acceptDiff,
  rejectDiff,
  acceptFile,
  rejectFile,
  acceptAll,
  rejectAll,
  setAutoApply,
  setAutoApplyCountdown,
  setComposerError,
  updateFileContent,
} = composerSlice.actions;

export default composerSlice.reducer;
