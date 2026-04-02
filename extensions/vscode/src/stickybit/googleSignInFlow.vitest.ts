import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGet } = vi.hoisted(() => ({
  mockGet: vi.fn(),
}));

vi.mock("vscode", () => ({
  workspace: {
    getConfiguration: vi.fn(() => ({
      get: mockGet,
    })),
  },
  commands: {
    executeCommand: vi.fn(),
  },
  env: {
    openExternal: vi.fn(),
  },
  Uri: {
    parse: (s: string) => ({ fsPath: s, toString: () => s }),
  },
}));

vi.mock("node-fetch", () => ({ default: vi.fn() }));

import { getStickybitAuthStatus, setSessionAuth } from "./googleSignInFlow";

describe("getStickybitAuthStatus", () => {
  beforeEach(() => {
    mockGet.mockReset();
    // Clear session auth before each test
    setSessionAuth(undefined);
  });

  it("when gate is off: approved and gate disabled", () => {
    mockGet.mockImplementation((key: string) => {
      if (key === "stickybitRequireGoogleSignIn") {
        return false;
      }
      if (key === "stickybitGoogleClientId") {
        return "";
      }
      return undefined;
    });

    expect(getStickybitAuthStatus()).toEqual({
      approved: true,
      gateEnabled: false,
      googleOAuthClientConfigured: false,
    });
  });

  it("when gate is on and OAuth client missing: not approved", () => {
    mockGet.mockImplementation((key: string) => {
      if (key === "stickybitRequireGoogleSignIn") {
        return true;
      }
      if (key === "stickybitGoogleClientId") {
        return "   ";
      }
      return undefined;
    });

    expect(getStickybitAuthStatus()).toEqual({
      approved: false,
      email: undefined,
      gateEnabled: true,
      googleOAuthClientConfigured: false,
    });
  });

  it("when gate is on and stored approval exists: approved with email", () => {
    mockGet.mockImplementation((key: string) => {
      if (key === "stickybitRequireGoogleSignIn") {
        return true;
      }
      if (key === "stickybitGoogleClientId") {
        return "abc.apps.googleusercontent.com";
      }
      return undefined;
    });
    // Simulate session auth (would be set during this VS Code session)
    setSessionAuth({
      approved: true,
      email: "dev@sn15.ai",
      updatedAt: 1,
    });

    expect(getStickybitAuthStatus()).toEqual({
      approved: true,
      email: "dev@sn15.ai",
      gateEnabled: true,
      googleOAuthClientConfigured: true,
    });
  });

  it("default require-google is true when setting is undefined", () => {
    mockGet.mockImplementation((key: string) => {
      if (key === "stickybitRequireGoogleSignIn") {
        return undefined;
      }
      if (key === "stickybitGoogleClientId") {
        return "x";
      }
      return undefined;
    });

    const s = getStickybitAuthStatus();
    expect(s.gateEnabled).toBe(true);
    expect(s.approved).toBe(false);
  });
});

describe("Stickybit auth persistence", () => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it("clears approval after module reload (simulated VS Code restart)", async () => {
    mockGet.mockImplementation((key: string) => {
      if (key === "stickybitRequireGoogleSignIn") return true;
      if (key === "stickybitGoogleClientId")
        return "abc.apps.googleusercontent.com";
      return undefined;
    });

    // Import module and set in-memory auth
    const first = await import("./googleSignInFlow");
    first.setSessionAuth({
      approved: true,
      email: "dev@sn15.ai",
      updatedAt: 1,
    });
    expect(first.getStickybitAuthStatus().approved).toBe(true);

    // Simulate VS Code restart by resetting module cache and re-importing.
    vi.resetModules();
    const second = await import("./googleSignInFlow");
    expect(second.getStickybitAuthStatus()).toEqual({
      approved: false,
      email: undefined,
      gateEnabled: true,
      googleOAuthClientConfigured: true,
    });
  });
});
