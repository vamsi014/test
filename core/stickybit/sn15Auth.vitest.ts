import { describe, expect, it } from "vitest";

import { isSn15ApprovedEmail, SN15_EMAIL_SUFFIX } from "./sn15Auth.js";

describe("isSn15ApprovedEmail", () => {
  it("approves lowercase @sn15.ai", () => {
    expect(isSn15ApprovedEmail("dev@sn15.ai")).toBe(true);
  });

  it("approves mixed case domain", () => {
    expect(isSn15ApprovedEmail("Dev@SN15.AI")).toBe(true);
  });

  it("trims whitespace", () => {
    expect(isSn15ApprovedEmail("  dev@sn15.ai  ")).toBe(true);
  });

  it("rejects other domains", () => {
    expect(isSn15ApprovedEmail("a@gmail.com")).toBe(false);
    expect(isSn15ApprovedEmail("user@sn15.ai.evil.com")).toBe(false);
    expect(isSn15ApprovedEmail("evil@notsn15.ai")).toBe(false);
  });

  it("exports expected suffix", () => {
    expect(SN15_EMAIL_SUFFIX).toBe("@sn15.ai");
  });
});
