import { beforeEach, describe, expect, it, mock } from "bun:test";

const safeSpy = mock(async (_input: unknown) => {
  null;
});
const requireAdminSpy = mock(async () => ({ user: { id: "admin" } }));

mock.module("@/lib/auth/guard", () => ({ requireAdmin: requireAdminSpy }));
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: safeSpy,
}));

const { notifyTwoFactor } = await import(
  "@/app/features/two-factor-setup-form/two-factor-notifications"
);

describe("notifyTwoFactor", () => {
  beforeEach(() => {
    safeSpy.mockClear();
  });

  it("notifies when two-factor is enabled", async () => {
    await notifyTwoFactor(true);

    expect(safeSpy).toHaveBeenCalledWith({
      userId: "admin",
      type: "security.two_factor_enabled",
      severity: "success",
    });
  });

  it("notifies when two-factor is disabled", async () => {
    await notifyTwoFactor(false);

    expect(safeSpy).toHaveBeenCalledWith({
      userId: "admin",
      type: "security.two_factor_disabled",
      severity: "warning",
    });
  });

  it("does not notify when the user is not an admin", async () => {
    requireAdminSpy.mockImplementationOnce(async () => {
      throw new Error("redirect");
    });

    await expect(notifyTwoFactor(true)).rejects.toThrow();
    expect(safeSpy).not.toHaveBeenCalled();
  });
});
