import { describe, expect, it } from "vitest";

import { canMutateWorkspace, hasPermission } from "./permissions.js";

describe("permission policy", () => {
  it("allows owners to perform every current permission", () => {
    expect(hasPermission("owner", "workspace.manage")).toBe(true);
    expect(hasPermission("owner", "proposal.approve")).toBe(true);
    expect(hasPermission("owner", "integration.manage")).toBe(true);
  });

  it("prevents viewers from mutating workspace data", () => {
    expect(canMutateWorkspace("viewer")).toBe(false);
    expect(hasPermission("viewer", "task.mutate")).toBe(false);
    expect(hasPermission("viewer", "proposal.approve")).toBe(false);
  });

  it("represents future roles without granting owner-only workspace management", () => {
    expect(canMutateWorkspace("admin")).toBe(true);
    expect(canMutateWorkspace("editor")).toBe(true);
    expect(hasPermission("admin", "workspace.manage")).toBe(false);
    expect(hasPermission("editor", "integration.manage")).toBe(false);
  });
});
