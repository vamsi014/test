import { useContext } from "react";
import styled from "styled-components";
import { DiffBlock, DiffBlockType } from "core/composer/types";
import { IdeMessengerContext } from "../../context/IdeMessenger";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { acceptDiff, rejectDiff } from "../../redux/slices/composerSlice";

const ViewerContainer = styled.div`
  padding: 16px;
  flex: 1;
`;

const FileHeader = styled.div`
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
`;

const FilePath = styled.h3`
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.foreground};
  font-family: monospace;
`;

const FileMetadata = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
`;

const DiffBlockContainer = styled.div<{ $status: DiffBlock["status"] }>`
  margin-bottom: 24px;
  border: 1px solid
    ${({ $status, theme }) => {
      if ($status === "accepted") return theme.colors.success;
      if ($status === "rejected") return theme.colors.error;
      return theme.colors.border;
    }};
  border-radius: 8px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
`;

const DiffBlockHeader = styled.div<{ $status: DiffBlock["status"] }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background-color: ${({ $status, theme }) => {
    if ($status === "accepted") return `${theme.colors.success}20`;
    if ($status === "rejected") return `${theme.colors.error}20`;
    return theme.colors.hover;
  }};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const DiffInfo = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  font-family: monospace;
`;

const DiffActions = styled.div`
  display: flex;
  gap: 8px;
`;

const DiffActionButton = styled.button<{ $variant?: "accept" | "reject" }>`
  padding: 4px 12px;
  font-size: 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  background-color: ${({ $variant, theme }) => {
    if ($variant === "accept") return theme.colors.success;
    if ($variant === "reject") return theme.colors.error;
    return theme.colors.secondary;
  }};
  color: ${({ theme }) => theme.colors.background};
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const DiffContent = styled.div`
  font-family: monospace;
  font-size: 13px;
  line-height: 1.5;
`;

const DiffLine = styled.div<{ $type: "old" | "new" | "context" }>`
  padding: 2px 12px;
  background-color: ${({ $type, theme }) => {
    if ($type === "old") return `${theme.colors.error}20`;
    if ($type === "new") return `${theme.colors.success}20`;
    return "transparent";
  }};
  border-left: 3px solid
    ${({ $type, theme }) => {
      if ($type === "old") return theme.colors.error;
      if ($type === "new") return theme.colors.success;
      return "transparent";
    }};
  color: ${({ theme }) => theme.colors.foreground};

  &:hover {
    background-color: ${({ $type, theme }) => {
      if ($type === "old") return `${theme.colors.error}30`;
      if ($type === "new") return `${theme.colors.success}30`;
      return theme.colors.hover;
    }};
  }
`;

const LineNumber = styled.span`
  display: inline-block;
  width: 50px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  user-select: none;
`;

const LineContent = styled.span`
  white-space: pre-wrap;
  word-break: break-all;
`;

const EmptyState = styled.div`
  padding: 32px;
  text-align: center;
  color: ${({ theme }) => theme.colors.secondaryForeground};
`;

export const MultiFileDiffViewer = () => {
  const dispatch = useAppDispatch();
  const ideMessenger = useContext(IdeMessengerContext);
  const { files, currentFileIndex, currentDiffIndex } = useAppSelector(
    (state) => state.composer,
  );

  const currentFile = files[currentFileIndex];

  if (!currentFile) {
    return (
      <ViewerContainer>
        <EmptyState>No file selected</EmptyState>
      </ViewerContainer>
    );
  }

  const handleAcceptDiff = (diffId: string) => {
    dispatch(acceptDiff({ fileUri: currentFile.filepath, diffId }));
    ideMessenger.post("composer/acceptDiff", {
      fileUri: currentFile.filepath,
      diffId,
    });
  };

  const handleRejectDiff = (diffId: string) => {
    dispatch(rejectDiff({ fileUri: currentFile.filepath, diffId }));
    ideMessenger.post("composer/rejectDiff", {
      fileUri: currentFile.filepath,
      diffId,
    });
  };

  const getDiffTypeLabel = (type: DiffBlockType): string => {
    switch (type) {
      case "insert":
        return "Insert";
      case "delete":
        return "Delete";
      case "modify":
        return "Modify";
      default:
        return "Change";
    }
  };

  return (
    <ViewerContainer>
      <FileHeader>
        <FilePath>{currentFile.filepath}</FilePath>
        <FileMetadata>
          {currentFile.numDiffs} change{currentFile.numDiffs !== 1 ? "s" : ""}{" "}
          {currentFile.language && `• ${currentFile.language}`}
        </FileMetadata>
      </FileHeader>

      {currentFile.diffs.length === 0 ? (
        <EmptyState>No changes in this file</EmptyState>
      ) : (
        currentFile.diffs.map((diff, index) => (
          <DiffBlockContainer key={diff.id} $status={diff.status}>
            <DiffBlockHeader $status={diff.status}>
              <DiffInfo>
                {getDiffTypeLabel(diff.type)} • Lines {diff.startLine}-
                {diff.endLine}
                {diff.status === "accepted" && " • ✓ Accepted"}
                {diff.status === "rejected" && " • ✗ Rejected"}
              </DiffInfo>
              <DiffActions>
                {diff.status !== "accepted" && (
                  <DiffActionButton
                    $variant="accept"
                    onClick={() => handleAcceptDiff(diff.id)}
                  >
                    Accept
                  </DiffActionButton>
                )}
                {diff.status !== "rejected" && (
                  <DiffActionButton
                    $variant="reject"
                    onClick={() => handleRejectDiff(diff.id)}
                  >
                    Reject
                  </DiffActionButton>
                )}
              </DiffActions>
            </DiffBlockHeader>

            <DiffContent>
              {/* Show old lines (deletions) */}
              {diff.oldLines.map((line, lineIndex) => (
                <DiffLine key={`old-${lineIndex}`} $type="old">
                  <LineNumber>- {diff.startLine + lineIndex}</LineNumber>
                  <LineContent>{line || " "}</LineContent>
                </DiffLine>
              ))}

              {/* Show new lines (additions) */}
              {diff.newLines.map((line, lineIndex) => (
                <DiffLine key={`new-${lineIndex}`} $type="new">
                  <LineNumber>+ {diff.startLine + lineIndex}</LineNumber>
                  <LineContent>{line || " "}</LineContent>
                </DiffLine>
              ))}
            </DiffContent>
          </DiffBlockContainer>
        ))
      )}
    </ViewerContainer>
  );
};
