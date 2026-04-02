import React, { useCallback, useContext, useState } from "react";
import ContinueLogo from "../components/svg/ContinueLogo";
import { IdeMessengerContext } from "../context/IdeMessenger";

/** Inline styles so sign-in is visible even if Tailwind purges chat-only classes in the webview build. */
const shell: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  boxSizing: "border-box",
  padding: "2rem",
  textAlign: "center",
  backgroundColor: "var(--vscode-editor-background)",
  color: "var(--vscode-foreground)",
};

const primaryButton: React.CSSProperties = {
  marginTop: "1rem",
  padding: "0.75rem 1.75rem",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
  borderRadius: "6px",
  border:
    "1px solid var(--vscode-button-border, var(--vscode-contrastBorder, transparent))",
  backgroundColor: "var(--vscode-button-background)",
  color: "var(--vscode-button-foreground)",
  minWidth: "260px",
};

const secondaryButton: React.CSSProperties = {
  marginTop: "0.75rem",
  padding: "0.5rem 1rem",
  fontSize: "13px",
  cursor: "pointer",
  borderRadius: "6px",
  border:
    "1px solid var(--vscode-button-secondaryBorder, var(--vscode-contrastBorder, transparent))",
  backgroundColor: "var(--vscode-button-secondaryBackground)",
  color: "var(--vscode-button-secondaryForeground)",
  minWidth: "260px",
};

const muted: React.CSSProperties = {
  color: "var(--vscode-descriptionForeground)",
  fontSize: "13px",
  maxWidth: "28rem",
  lineHeight: 1.5,
  marginTop: "0.5rem",
};

const errorText: React.CSSProperties = {
  color: "var(--vscode-errorForeground, #f14c4c)",
  fontSize: "12px",
  maxWidth: "28rem",
  marginTop: "1rem",
};

const hintText: React.CSSProperties = {
  color: "var(--vscode-list-warningForeground, #cca700)",
  fontSize: "12px",
  maxWidth: "28rem",
  marginTop: "0.5rem",
};

const callout: React.CSSProperties = {
  marginTop: "1rem",
  padding: "0.75rem 1rem",
  maxWidth: "28rem",
  textAlign: "left",
  fontSize: "13px",
  lineHeight: 1.5,
  borderRadius: "6px",
  border: "1px solid var(--vscode-inputValidation-warningBorder, #cca700)",
  backgroundColor: "var(--vscode-inputValidation-warningBackground)",
  color: "var(--vscode-foreground)",
};

export default function Login({
  onSignedIn,
  statusHint,
  oauthClientConfigured = true,
}: {
  onSignedIn?: () => void;
  statusHint?: string;
  /** False when `continue.stickybitGoogleClientId` is empty in VS Code settings */
  oauthClientConfigured?: boolean;
}) {
  const ideMessenger = useContext(IdeMessengerContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openOAuthSettings = () => {
    void ideMessenger.request("stickybit/openGoogleOAuthSettings", undefined);
  };

  const handleLogin = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await ideMessenger.request(
        "stickybit/googleSignIn",
        undefined,
      );
      if (res.status !== "success" || res.content === undefined) {
        setError("Sign-in did not complete.");
        return;
      }
      const { status, reason, email } = res.content;
      if (status === "approved") {
        ideMessenger.post("showToast", [
          "info",
          email ? `Signed in as ${email}` : "Signed in",
        ]);
        onSignedIn?.();
      } else {
        const msg =
          reason ??
          (email
            ? `This Google account (${email}) is not allowed.`
            : "Sign-in was declined.");
        setError(msg);
        ideMessenger.post("showToast", ["error", msg]);
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
    } finally {
      setBusy(false);
    }
  }, [ideMessenger, onSignedIn]);

  const signInBlocked = !oauthClientConfigured;

  return (
    <div style={shell} data-testid="stickybit-login-screen">
      <ContinueLogo height={100} />
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginTop: "1.5rem" }}>
        Stickybit
      </h1>
      <p style={muted}>Internal AI for SN15 AI & Robotics</p>
      {signInBlocked ? (
        <div style={callout}>
          <strong>Google OAuth Client ID required.</strong> Create a{" "}
          <em>Desktop</em> OAuth client in Google Cloud Console, then set{" "}
          <code style={{ wordBreak: "break-all" }}>
            continue.stickybitGoogleClientId
          </code>{" "}
          in VS Code settings. Add redirect URI{" "}
          <code style={{ wordBreak: "break-all" }}>
            {`http://127.0.0.1:<port>/oauth2callback`}
          </code>{" "}
          (port matches <code>continue.stickybitGoogleOAuthPort</code>, default
          8765).
        </div>
      ) : null}
      <p style={{ ...muted, marginTop: "1rem" }}>
        Sign in with your Google account. Only <strong>@sn15.ai</strong>{" "}
        addresses are approved. Your browser will open to complete sign-in, then
        return you here.
      </p>
      {statusHint ? <p style={hintText}>{statusHint}</p> : null}
      <button
        type="button"
        disabled={busy || signInBlocked}
        onClick={() => void handleLogin()}
        style={{
          ...primaryButton,
          opacity: busy || signInBlocked ? 0.65 : 1,
          cursor: busy || signInBlocked ? "not-allowed" : "pointer",
        }}
      >
        {busy
          ? "Opening browser…"
          : signInBlocked
            ? "Set Client ID in settings first"
            : "Sign in with Google (@sn15.ai)"}
      </button>
      {signInBlocked ? (
        <button
          type="button"
          onClick={openOAuthSettings}
          style={secondaryButton}
        >
          Open Google OAuth setting
        </button>
      ) : null}
      {error ? <p style={errorText}>{error}</p> : null}
    </div>
  );
}
