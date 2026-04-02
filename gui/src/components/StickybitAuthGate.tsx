import { useCallback, useContext, useEffect, useState } from "react";
import { IdeMessengerContext } from "../context/IdeMessenger";
import { useWebviewListener } from "../hooks/useWebviewListener";
import Login from "../pages/Login";

const AUTH_CHECK_TIMEOUT_MS = 5_000;

type GateState =
  | { phase: "loading" }
  | {
      phase: "ready";
      approved: boolean;
      gateEnabled: boolean;
      /** Shown on Login when auth check failed (must still sign in if gate is on) */
      statusHint?: string;
      /** From extension; omitted on auth-check errors (Login defaults to assuming configured) */
      googleOAuthClientConfigured?: boolean;
    };

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = window.setTimeout(
      () => reject(new Error("Auth status request timed out")),
      ms,
    );
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/**
 * Blocks the main UI until the extension reports the user may proceed.
 * **Always** uses `stickybit/getAuthStatus` (never a static HTML flag) so the
 * gate cannot be bypassed by a stale or wrong `window.__STICKYBIT_REQUIRE_GOOGLE__`
 * injection when the webview is retained hidden.
 */
export default function StickybitAuthGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const ideMessenger = useContext(IdeMessengerContext);
  const [state, setState] = useState<GateState>({ phase: "loading" });

  const runAuthCheck = useCallback(
    async (opts?: { showLoading?: boolean }) => {
      if (opts?.showLoading) {
        setState({ phase: "loading" });
      }

      try {
        const res = await withTimeout(
          ideMessenger.request("stickybit/getAuthStatus", undefined),
          AUTH_CHECK_TIMEOUT_MS,
        );

        if (res.status === "success" && res.content !== undefined) {
          const { approved, gateEnabled, googleOAuthClientConfigured } =
            res.content;
          setState({
            phase: "ready",
            approved,
            gateEnabled,
            googleOAuthClientConfigured,
          });
          return;
        }

        const errMsg =
          res.status === "error"
            ? res.error
            : "Could not verify sign-in status.";
        setState({
          phase: "ready",
          approved: false,
          gateEnabled: true,
          statusHint: errMsg,
        });
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        setState({
          phase: "ready",
          approved: false,
          gateEnabled: true,
          statusHint: msg,
        });
      }
    },
    [ideMessenger],
  );

  useEffect(() => {
    void runAuthCheck();
  }, [runAuthCheck]);

  useWebviewListener("stickybit/refreshAuth", async () => {
    await runAuthCheck({ showLoading: true });
  });

  if (state.phase === "loading") {
    return (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--vscode-foreground)",
          backgroundColor: "var(--vscode-editor-background)",
          fontSize: "13px",
        }}
      >
        Checking sign-in…
      </div>
    );
  }

  if (state.gateEnabled && !state.approved) {
    return (
      <Login
        statusHint={state.statusHint}
        oauthClientConfigured={state.googleOAuthClientConfigured ?? true}
        onSignedIn={() => {
          setState({
            phase: "ready",
            approved: true,
            gateEnabled: true,
            googleOAuthClientConfigured: true,
          });
        }}
      />
    );
  }

  return <>{children}</>;
}
