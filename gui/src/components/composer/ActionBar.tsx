import styled from "styled-components";

const ActionBarContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-top: 2px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  gap: 16px;
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const ActionButton = styled.button<{
  $variant?: "primary" | "success" | "danger" | "secondary";
}>`
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;

  background-color: ${({ $variant, theme }) => {
    switch ($variant) {
      case "primary":
        return theme.colors.primary;
      case "success":
        return theme.colors.success;
      case "danger":
        return theme.colors.error;
      case "secondary":
      default:
        return theme.colors.secondary;
    }
  }};

  color: ${({ $variant, theme }) =>
    $variant === "secondary"
      ? theme.colors.foreground
      : theme.colors.background};

  &:hover:not(:disabled) {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const ProgressInfo = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ProgressBar = styled.div`
  width: 200px;
  height: 6px;
  background-color: ${({ theme }) => theme.colors.border};
  border-radius: 3px;
  overflow: hidden;
`;

const ProgressFill = styled.div<{ $progress: number }>`
  height: 100%;
  width: ${({ $progress }) => $progress}%;
  background-color: ${({ theme }) => theme.colors.success};
  transition: width 0.3s ease;
`;

const KeyboardHint = styled.span`
  font-size: 11px;
  padding: 3px 6px;
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 3px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  font-family: monospace;
  font-weight: normal;
`;

interface ActionBarProps {
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onApply: () => void;
  totalDiffs: number;
  acceptedDiffs: number;
  isApplying: boolean;
}

export const ActionBar = ({
  onAcceptAll,
  onRejectAll,
  onApply,
  totalDiffs,
  acceptedDiffs,
  isApplying,
}: ActionBarProps) => {
  const progress =
    totalDiffs > 0 ? Math.round((acceptedDiffs / totalDiffs) * 100) : 0;
  const canApply = acceptedDiffs > 0;

  return (
    <ActionBarContainer>
      <ProgressInfo>
        <div>
          {acceptedDiffs} of {totalDiffs} changes accepted ({progress}%)
        </div>
        <ProgressBar>
          <ProgressFill $progress={progress} />
        </ProgressBar>
      </ProgressInfo>

      <ActionGroup>
        <ActionButton
          $variant="secondary"
          onClick={onRejectAll}
          disabled={isApplying}
        >
          Reject All
        </ActionButton>

        <ActionButton
          $variant="success"
          onClick={onAcceptAll}
          disabled={isApplying}
        >
          Accept All
          <KeyboardHint>⌘ ↵</KeyboardHint>
        </ActionButton>

        <ActionButton
          $variant="primary"
          onClick={onApply}
          disabled={!canApply || isApplying}
          title={
            !canApply
              ? "Accept at least one change to apply"
              : "Apply accepted changes to files"
          }
        >
          {isApplying ? "Applying..." : "Apply Changes"}
          <KeyboardHint>⇧ ⌘ ↵</KeyboardHint>
        </ActionButton>
      </ActionGroup>
    </ActionBarContainer>
  );
};
