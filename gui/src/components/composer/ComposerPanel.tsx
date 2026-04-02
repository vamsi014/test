import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { IdeMessengerContext } from "../../context/IdeMessenger";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  acceptAll,
  closeComposer,
  navigateToNextDiff,
  navigateToPrevDiff,
  rejectAll,
} from "../../redux/slices/composerSlice";
import { CustomScrollbarDiv } from "../index";
import { ActionBar } from "./ActionBar";
import { DiffNavigator } from "./DiffNavigator";
import { FileTreeView } from "./FileTreeView";
import { MultiFileDiffViewer } from "./MultiFileDiffViewer";
import { ROUTES } from "../../util/navigation";

const ComposerContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.foreground};
`;

const ComposerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
`;

const HeaderTitle = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.foreground};
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.foreground};
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 20px;
  line-height: 1;

  &:hover {
    background-color: ${({ theme }) => theme.colors.hover};
  }
`;

const ComposerBody = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const LeftPanel = styled.div`
  width: 250px;
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
`;

const RightPanel = styled(CustomScrollbarDiv)`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
`;

const ErrorContainer = styled.div`
  padding: 16px;
  margin: 16px;
  background-color: ${({ theme }) => theme.colors.error}20;
  border: 1px solid ${({ theme }) => theme.colors.error};
  border-radius: 8px;
  color: ${({ theme }) => theme.colors.error};
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  padding: 32px;
  text-align: center;

  h3 {
    margin: 0 0 8px 0;
    font-size: 18px;
  }

  p {
    margin: 0;
    font-size: 14px;
  }
`;

export const ComposerPanel = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const ideMessenger = useContext(IdeMessengerContext);
  const composerState = useAppSelector((state) => state.composer);

  const { isOpen, files, mode, error, currentFileIndex } = composerState;

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Tab: Accept current diff
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        handleAcceptCurrent();
      }
      // Escape: Reject current diff
      else if (e.key === "Escape") {
        e.preventDefault();
        handleRejectCurrent();
      }
      // Cmd/Ctrl + Enter: Accept all
      else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleAcceptAll();
      }
      // Cmd/Ctrl + K, then N: Next diff
      else if (e.key === "n" && (e.metaKey || e.ctrlKey) && e.altKey) {
        e.preventDefault();
        dispatch(navigateToNextDiff());
      }
      // Cmd/Ctrl + K, then P: Previous diff
      else if (e.key === "p" && (e.metaKey || e.ctrlKey) && e.altKey) {
        e.preventDefault();
        dispatch(navigateToPrevDiff());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, dispatch, currentFileIndex]);

  const handleClose = () => {
    dispatch(closeComposer());
    navigate(ROUTES.HOME);
    void ideMessenger.post("composer/close", undefined);
  };

  const handleAcceptAll = () => {
    dispatch(acceptAll());
    ideMessenger.post("composer/acceptAll", undefined);
  };

  const handleRejectAll = () => {
    dispatch(rejectAll());
    ideMessenger.post("composer/rejectAll", undefined);
  };

  const handleApplyChanges = () => {
    ideMessenger.post("composer/applyChanges", undefined);
  };

  const handleAcceptCurrent = () => {
    const currentFile = files[currentFileIndex];
    if (!currentFile) return;

    const currentDiff = currentFile.diffs[composerState.currentDiffIndex];
    if (!currentDiff) return;

    ideMessenger.post("composer/acceptDiff", {
      fileUri: currentFile.filepath,
      diffId: currentDiff.id,
    });
  };

  const handleRejectCurrent = () => {
    const currentFile = files[currentFileIndex];
    if (!currentFile) return;

    const currentDiff = currentFile.diffs[composerState.currentDiffIndex];
    if (!currentDiff) return;

    ideMessenger.post("composer/rejectDiff", {
      fileUri: currentFile.filepath,
      diffId: currentDiff.id,
    });
  };

  if (!isOpen) {
    return null;
  }

  const totalDiffs = files.reduce((sum, file) => sum + file.numDiffs, 0);
  const acceptedDiffs = files.reduce(
    (sum, file) =>
      sum + file.diffs.filter((d) => d.status === "accepted").length,
    0,
  );

  return (
    <ComposerContainer>
      <ComposerHeader>
        <HeaderTitle>
          Composer - {files.length} file{files.length !== 1 ? "s" : ""},{" "}
          {totalDiffs} change{totalDiffs !== 1 ? "s" : ""}
        </HeaderTitle>
        <CloseButton onClick={handleClose} title="Close Composer">
          ×
        </CloseButton>
      </ComposerHeader>

      <ComposerBody>
        {files.length === 0 ? (
          <EmptyState>
            <h3>No Changes</h3>
            <p>There are no pending changes to review.</p>
          </EmptyState>
        ) : error ? (
          <ErrorContainer>
            <strong>Error:</strong> {error}
          </ErrorContainer>
        ) : (
          <>
            <LeftPanel>
              <FileTreeView />
            </LeftPanel>

            <RightPanel>
              <DiffNavigator />
              <MultiFileDiffViewer />
            </RightPanel>
          </>
        )}
      </ComposerBody>

      {files.length > 0 && !error && (
        <ActionBar
          onAcceptAll={handleAcceptAll}
          onRejectAll={handleRejectAll}
          onApply={handleApplyChanges}
          totalDiffs={totalDiffs}
          acceptedDiffs={acceptedDiffs}
          isApplying={mode === "applying"}
        />
      )}
    </ComposerContainer>
  );
};
