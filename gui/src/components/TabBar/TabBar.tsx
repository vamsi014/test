import { XMarkIcon, PlusIcon } from "@heroicons/react/24/outline";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import { newSession } from "../../redux/slices/sessionSlice";
import { addTab, removeTab, setActiveTab } from "../../redux/slices/tabsSlice";
import { RootState } from "../../redux/store";

const TabBarContainer = styled.div`
  display: flex;
  align-items: center;
  background-color: var(--vscode-sideBar-background);
  border-bottom: 1px solid var(--vscode-panel-border);
  height: 35px;
`;

export const TabBar = React.forwardRef<HTMLDivElement>((_, ref) => {
  const dispatch = useDispatch();
  const tabs = useSelector((state: RootState) => state.tabs.tabs);

  const handleNewTab = () => {
    dispatch(newSession());
    dispatch(
      addTab({ id: Date.now().toString(), title: "New Chat", isActive: true }),
    );
  };

  return (
    <TabBarContainer ref={ref}>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          onClick={() => dispatch(setActiveTab(tab.id))}
          style={{
            padding: "0 12px",
            cursor: "pointer",
            borderRight: "1px solid #333",
            fontSize: "12px",
            display: "flex",
            alignItems: "center",
            height: "100%",
            background: tab.isActive ? "#333" : "transparent",
          }}
        >
          {tab.title}
          <XMarkIcon
            width={12}
            className="ml-2 hover:text-red-500"
            onClick={(e) => {
              e.stopPropagation();
              dispatch(removeTab(tab.id));
            }}
          />
        </div>
      ))}
      <div
        onClick={handleNewTab}
        className="cursor-pointer p-2 hover:bg-gray-700"
      >
        <PlusIcon width={18} height={18} />
      </div>
    </TabBarContainer>
  );
});
