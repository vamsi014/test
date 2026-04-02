import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { IdeMessengerContext } from "../context/IdeMessenger";
import { MockIdeMessenger } from "../context/MockIdeMessenger";
import StickybitAuthGate from "./StickybitAuthGate";

function Provider({
  messenger,
  children,
}: {
  messenger: MockIdeMessenger;
  children: React.ReactNode;
}) {
  return (
    <IdeMessengerContext.Provider value={messenger}>
      {children}
    </IdeMessengerContext.Provider>
  );
}

describe("StickybitAuthGate", () => {
  it("shows login when gate is on and user is not approved", async () => {
    const messenger = new MockIdeMessenger();
    messenger.responses["stickybit/getAuthStatus"] = {
      approved: false,
      gateEnabled: true,
      googleOAuthClientConfigured: true,
    };

    render(
      <Provider messenger={messenger}>
        <StickybitAuthGate>
          <div data-testid="main-chat">Chat</div>
        </StickybitAuthGate>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("stickybit-login-screen")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("main-chat")).toBeNull();
  });

  it("shows main UI when approved", async () => {
    const messenger = new MockIdeMessenger();
    messenger.responses["stickybit/getAuthStatus"] = {
      approved: true,
      gateEnabled: true,
      googleOAuthClientConfigured: true,
    };

    render(
      <Provider messenger={messenger}>
        <StickybitAuthGate>
          <div data-testid="main-chat">Chat</div>
        </StickybitAuthGate>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("main-chat")).toBeInTheDocument();
    });
  });

  it("shows main UI when extension reports gate disabled (e.g. setting off)", async () => {
    const messenger = new MockIdeMessenger();
    messenger.responses["stickybit/getAuthStatus"] = {
      approved: true,
      gateEnabled: false,
      googleOAuthClientConfigured: false,
    };

    render(
      <Provider messenger={messenger}>
        <StickybitAuthGate>
          <div data-testid="main-chat">Chat</div>
        </StickybitAuthGate>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("main-chat")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("stickybit-login-screen")).toBeNull();
  });
});
