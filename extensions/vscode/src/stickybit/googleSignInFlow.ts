import crypto from "crypto";
import http from "http";

import fetch from "node-fetch";
import * as vscode from "vscode";

import type {
  StickybitAuthStatus,
  StickybitGoogleSignInResult,
} from "core/protocol/ideWebview";
import {
  isSn15ApprovedEmail,
  SN15_EMAIL_SUFFIX,
} from "core/stickybit/sn15Auth";
import {
  getContinueBoolean,
  getContinueNumber,
  getContinueString,
} from "../util/continueSettings";

const GOOGLE_AUTH = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO = "https://www.googleapis.com/oauth2/v3/userinfo";

export { SN15_EMAIL_SUFFIX };

type StoredAuth = {
  approved: boolean;
  email?: string;
  updatedAt: number;
};

/**
 * Session-only auth storage (resets on VS Code restart).
 * Forces re-authentication every time VS Code is opened.
 */
let sessionAuth: StoredAuth | undefined = undefined;

/** Test helper to set session auth (exported for tests only) */
export function setSessionAuth(auth: StoredAuth | undefined): void {
  sessionAuth = auth;
}

function randomVerifier(): string {
  const possible =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  let out = "";
  for (let i = 0; i < 64; i++) {
    out += possible[Math.floor(Math.random() * possible.length)];
  }
  return out;
}

async function codeChallengeS256(verifier: string): Promise<string> {
  const hash = crypto.createHash("sha256").update(verifier).digest();
  return hash
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function getGateEnabled(): boolean {
  return getContinueBoolean("stickybitRequireGoogleSignIn", true) !== false;
}

function getGoogleOAuthClientConfigured(): boolean {
  return getContinueString("stickybitGoogleClientId").trim().length > 0;
}

/** Opens Settings on the Stickybit Google OAuth Client ID field. */
export function openStickybitGoogleOAuthSettings(): void {
  void vscode.commands.executeCommand(
    "workbench.action.openSettings",
    "@id:continue.stickybitGoogleClientId",
  );
}

export function getStickybitAuthStatus(): StickybitAuthStatus {
  const googleOAuthClientConfigured = getGoogleOAuthClientConfigured();
  if (!getGateEnabled()) {
    return {
      approved: true,
      gateEnabled: false,
      googleOAuthClientConfigured,
    };
  }
  // Check session-only storage (resets on VS Code restart)
  if (sessionAuth?.approved === true) {
    return {
      approved: true,
      email: sessionAuth.email,
      gateEnabled: true,
      googleOAuthClientConfigured,
    };
  }
  return {
    approved: false,
    email: sessionAuth?.email,
    gateEnabled: true,
    googleOAuthClientConfigured,
  };
}

export async function signOutStickybit(): Promise<void> {
  sessionAuth = undefined;
}

export async function runStickybitGoogleSignIn(
  context: vscode.ExtensionContext,
): Promise<StickybitGoogleSignInResult> {
  const clientId = getContinueString("stickybitGoogleClientId").trim();
  if (!clientId) {
    return {
      status: "denied",
      reason:
        "Set continue.stickybitGoogleClientId to your Google OAuth Client ID (Desktop app). Add redirect URI http://127.0.0.1:<port>/oauth2callback in Google Cloud Console.",
    };
  }

  const clientSecret = getContinueString("stickybitGoogleClientSecret").trim();
  const port = getContinueNumber("stickybitGoogleOAuthPort", 8765);
  const redirectPath = "/oauth2callback";
  const redirectUri = `http://127.0.0.1:${port}${redirectPath}`;

  const codeVerifier = randomVerifier();
  const codeChallenge = await codeChallengeS256(codeVerifier);
  const state = crypto.randomBytes(16).toString("hex");

  return await new Promise<StickybitGoogleSignInResult>((resolve) => {
    let settled = false;
    let timeoutId: NodeJS.Timeout;
    let server!: http.Server;

    const finish = (result: StickybitGoogleSignInResult) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timeoutId);
      try {
        server.close();
      } catch {
        /* ignore */
      }
      resolve(result);
    };

    server = http.createServer(async (req, res) => {
      if (!req.url?.includes(redirectPath)) {
        res.writeHead(404);
        res.end();
        return;
      }

      const url = new URL(req.url, `http://127.0.0.1:${port}`);
      const code = url.searchParams.get("code");
      const returnedState = url.searchParams.get("state");
      const oauthError = url.searchParams.get("error");

      const html = (body: string) =>
        `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Stickybit</title></head><body style="font-family:system-ui,sans-serif;padding:24px;">${body}</body></html>`;

      if (oauthError) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(
          html(
            `<p><strong>Sign-in failed:</strong> ${oauthError}</p><p>You can close this tab.</p>`,
          ),
        );
        try {
          server.close();
        } catch {
          /* ignore */
        }
        finish({ status: "denied", reason: oauthError });
        return;
      }

      if (!code || returnedState !== state) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(html(`<p>Invalid OAuth response.</p>`));
        try {
          server.close();
        } catch {
          /* ignore */
        }
        finish({ status: "denied", reason: "Invalid OAuth state or code." });
        return;
      }

      try {
        const tokenParams: Record<string, string> = {
          code,
          client_id: clientId,
          code_verifier: codeVerifier,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
        };
        if (clientSecret) {
          tokenParams.client_secret = clientSecret;
        }
        const tokenRes = await fetch(GOOGLE_TOKEN, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(tokenParams).toString(),
        });
        const tokenJson: any = await tokenRes.json();
        if (!tokenRes.ok) {
          throw new Error(
            tokenJson.error_description ||
              tokenJson.error ||
              "Token exchange failed",
          );
        }
        const accessToken = tokenJson.access_token as string;
        const userRes = await fetch(GOOGLE_USERINFO, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const user: any = await userRes.json();
        const email = user.email as string | undefined;
        if (!email) {
          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
          res.end(
            html(`<p>Google did not return an email for this account.</p>`),
          );
          try {
            server.close();
          } catch {
            /* ignore */
          }
          finish({ status: "denied", reason: "No email in Google profile." });
          return;
        }

        const approved = isSn15ApprovedEmail(email);
        const now = Date.now();
        // Store in session-only memory (clears on VS Code restart)
        sessionAuth = {
          approved,
          email,
          updatedAt: now,
        };

        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        if (approved) {
          res.end(
            html(
              `<p><strong>Signed in</strong> as ${email}</p><p>Return to VS Code — Stickybit is ready.</p>`,
            ),
          );
          try {
            server.close();
          } catch {
            /* ignore */
          }
          finish({ status: "approved", email });
        } else {
          res.end(
            html(
              `<p><strong>Access denied.</strong> ${email} is not an ${SN15_EMAIL_SUFFIX} account.</p><p>Close this tab and sign in with your SN15 Google account.</p>`,
            ),
          );
          try {
            server.close();
          } catch {
            /* ignore */
          }
          finish({
            status: "denied",
            email,
            reason: `Only ${SN15_EMAIL_SUFFIX} accounts are allowed.`,
          });
        }
      } catch (e: any) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(
          html(`<p><strong>Error:</strong> ${e?.message ?? String(e)}</p>`),
        );
        try {
          server.close();
        } catch {
          /* ignore */
        }
        finish({
          status: "denied",
          reason: e?.message ?? String(e),
        });
      }
    });

    timeoutId = setTimeout(
      () => {
        finish({
          status: "denied",
          reason: "Sign-in timed out. Close this notification and try again.",
        });
      },
      15 * 60 * 1000,
    );

    server.on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        finish({
          status: "denied",
          reason: `Port ${port} is already in use. Change continue.stickybitGoogleOAuthPort or free the port.`,
        });
      } else {
        finish({ status: "denied", reason: err.message });
      }
    });

    server.listen(port, "127.0.0.1", () => {
      const authUrl = new URL(GOOGLE_AUTH);
      authUrl.searchParams.set("client_id", clientId);
      authUrl.searchParams.set("redirect_uri", redirectUri);
      authUrl.searchParams.set("response_type", "code");
      authUrl.searchParams.set("scope", "openid email profile");
      authUrl.searchParams.set("state", state);
      authUrl.searchParams.set("code_challenge", codeChallenge);
      authUrl.searchParams.set("code_challenge_method", "S256");

      void vscode.env
        .openExternal(vscode.Uri.parse(authUrl.toString()))
        .then((opened) => {
          if (!opened) {
            finish({
              status: "denied",
              reason:
                "VS Code could not open a browser for Google sign-in. Check your default browser settings and try again.",
            });
          }
        })
        .catch((err) => {
          finish({
            status: "denied",
            reason: err instanceof Error ? err.message : String(err),
          });
        });
    });
  });
}
