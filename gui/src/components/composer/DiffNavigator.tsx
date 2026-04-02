import styled from "styled-components";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  navigateToNextDiff,
  navigateToPrevDiff,
} from "../../redux/slices/composerSlice";

const NavigatorContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background-color: ${({ theme }) => theme.colors.sidebarBackground};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  gap: 12px;
`;

const NavigatorInfo = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  flex: 1;
`;

const NavigatorButtons = styled.div`
  display: flex;
  gap: 8px;
`;

const NavButton = styled.button`
  padding: 6px 12px;
  font-size: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.foreground};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.hover};
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const KeyboardHint = styled.span`
  font-size: 10px;
  padding: 2px 4px;
  background-color: ${({ theme }) => theme.colors.hover};
  border-radius: 3px;
  color: ${({ theme }) => theme.colors.secondaryForeground};
  font-family: monospace;
`;

export const DiffNavigator = () => {
  const dispatch = useAppDispatch();
  const { files, currentFileIndex, currentDiffIndex } = useAppSelector(
    (state) => state.composer,
  );

  const currentFile = files[currentFileIndex];
  const totalDiffs = files.reduce((sum, file) => sum + file.numDiffs, 0);

  // Calculate current diff position across all files
  let currentDiffPosition = 0;
  for (let i = 0; i < currentFileIndex; i++) {
    currentDiffPosition += files[i].numDiffs;
  }
  currentDiffPosition += currentDiffIndex + 1;

  const canNavigatePrev = currentDiffPosition > 1;
  const canNavigateNext = currentDiffPosition < totalDiffs;

  const handlePrevious = () => {
    if (canNavigatePrev) {
      dispatch(navigateToPrevDiff());
    }
  };

  const handleNext = () => {
    if (canNavigateNext) {
      dispatch(navigateToNextDiff());
    }
  };

  if (!currentFile) {
    return null;
  }

  return (
    <NavigatorContainer>
      <NavigatorInfo>
        Change {currentDiffPosition} of {totalDiffs} • File{" "}
        {currentFileIndex + 1} of {files.length}
      </NavigatorInfo>

      <NavigatorButtons>
        <NavButton onClick={handlePrevious} disabled={!canNavigatePrev}>
          ← Previous
          <KeyboardHint>⌥ ⌘ P</KeyboardHint>
        </NavButton>
        <NavButton onClick={handleNext} disabled={!canNavigateNext}>
          Next →<KeyboardHint>⌥ ⌘ N</KeyboardHint>
        </NavButton>
      </NavigatorButtons>
    </NavigatorContainer>
  );
};
