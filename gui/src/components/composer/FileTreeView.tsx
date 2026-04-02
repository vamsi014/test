import { useContext } from "react";
import styled from "styled-components";
import { FileChangeStatus } from "core/composer/types";
import { IdeMessengerContext } from "../../context/IdeMessenger";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  acceptFile,
  rejectFile,
  setCurrentFileIndex,
} from "../../redux/slices/composerSlice";

const TreeContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px;
`;

const FileItem = styled.div<{ $isActive: boolean }>`
  padding: 8px 12px;
  margin-bottom: 4px;
  border-radius: 6px;
  cursor: pointer;
  background-color: ${({ $isActive, theme }) =>
    $isActive ? theme.colors.hover : "transparent"};
  border: 1px solid
    ${({ $isActive, theme }) =>
      $isActive ? theme.colors.primary : "transparent"};

  &:hover {
    background-color: ${({ theme }) => theme.colors.hover};
  }
`;

const FileHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const FileName = styled.div`
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
`;

const StatusBadge = styled.span<{ $status: FileChangeStatus }>`
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background-color: ${({ $status, theme }) => {
    switch ($status) {
      case "accepted":
        return `${theme.colors.success}40`;
      case "rejected":
        return `${theme.colors.error}40`;
      case "partial":
        return `${theme.colors.warning}40`;
      default:
        return `${theme.colors.secondary}40`;
    }
  }};
  color: ${({ $status, theme }) => {
    switch ($status) {
      case "accepted":
        return theme.colors.success;
      case "rejected":
        return theme.colors.error;
      case "partial":
        return theme.colors.warning;
      default:
        return theme.colors.secondaryForeground;
    }
  }};
`;

const FileStats = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  margin-top: 4px;
`;

const FileActions = styled.div`
  display: flex;
  gap: 4px;
  margin-top: 6px;
`;

const ActionButton = styled.button<{ $variant?: "accept" | "reject" }>`
  padding: 4px 8px;
  font-size: 11px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background-color: ${({ $variant, theme }) => {
    if ($variant === "accept") return `${theme.colors.success}20`;
    if ($variant === "reject") return `${theme.colors.error}20`;
    return theme.colors.hover;
  }};
  color: ${({ $variant, theme }) => {
    if ($variant === "accept") return theme.colors.success;
    if ($variant === "reject") return theme.colors.error;
    return theme.colors.foreground;
  }};

  &:hover {
    opacity: 0.8;
  }
`;

export const FileTreeView = () => {
  const dispatch = useAppDispatch();
  const ideMessenger = useContext(IdeMessengerContext);
  const { files, currentFileIndex } = useAppSelector((state) => state.composer);

  const handleFileClick = (index: number) => {
    dispatch(setCurrentFileIndex(index));
  };

  const handleAcceptFile = (
    e: React.MouseEvent,
    filepath: string,
    index: number,
  ) => {
    e.stopPropagation();
    dispatch(acceptFile(filepath));
    ideMessenger.post("composer/acceptFile", filepath);
  };

  const handleRejectFile = (
    e: React.MouseEvent,
    filepath: string,
    index: number,
  ) => {
    e.stopPropagation();
    dispatch(rejectFile(filepath));
    ideMessenger.post("composer/rejectFile", filepath);
  };

  const getFileName = (filepath: string) => {
    return filepath.split("/").pop() || filepath;
  };

  const getFilePath = (filepath: string) => {
    const parts = filepath.split("/");
    return parts.slice(0, -1).join("/");
  };

  return (
    <TreeContainer>
      {files.map((file, index) => {
        const acceptedCount = file.diffs.filter(
          (d) => d.status === "accepted",
        ).length;
        const rejectedCount = file.diffs.filter(
          (d) => d.status === "rejected",
        ).length;

        return (
          <FileItem
            key={file.filepath}
            $isActive={index === currentFileIndex}
            onClick={() => handleFileClick(index)}
          >
            <FileHeader>
              <FileName title={file.filepath}>
                {getFileName(file.filepath)}
              </FileName>
              <StatusBadge $status={file.status}>
                {file.status === "pending" && "Pending"}
                {file.status === "accepted" && "✓ Accepted"}
                {file.status === "rejected" && "✗ Rejected"}
                {file.status === "partial" && "Partial"}
              </StatusBadge>
            </FileHeader>

            {getFilePath(file.filepath) && (
              <FileStats title={file.filepath}>
                {getFilePath(file.filepath)}
              </FileStats>
            )}

            <FileStats>
              {file.numDiffs} change{file.numDiffs !== 1 ? "s" : ""} •{" "}
              {acceptedCount} accepted • {rejectedCount} rejected
            </FileStats>

            {file.status !== "accepted" && file.status !== "rejected" && (
              <FileActions>
                <ActionButton
                  $variant="accept"
                  onClick={(e) => handleAcceptFile(e, file.filepath, index)}
                  title="Accept all changes in this file"
                >
                  Accept All
                </ActionButton>
                <ActionButton
                  $variant="reject"
                  onClick={(e) => handleRejectFile(e, file.filepath, index)}
                  title="Reject all changes in this file"
                >
                  Reject All
                </ActionButton>
              </FileActions>
            )}
          </FileItem>
        );
      })}
    </TreeContainer>
  );
};
