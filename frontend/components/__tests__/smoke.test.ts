import { describe, it, expect } from "vitest";

// Basic sanity check so vitest has at least one suite to execute.
describe("demo suite", () => {
  it("confirms the testing rig is wired", () => {
    expect(true).toBe(true);
  });
});
