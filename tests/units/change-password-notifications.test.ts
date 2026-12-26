import { beforeEach, describe, expect, it, mock } from "bun:test";

const safeSpy = mock(async (_input: unknown) => {
  null;
});
const requireAdminSpy = mock(async () => ({ user: { id: "admin" } }));

mock.module("@/lib/auth/guard", () => ({ requireAdmin: requireAdminSpy }));
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: safeSpy,
}));

const { notifyPasswordChanged } = await import(
  "@/app/features/profile/change-notification-password"
);

describe("notifyPasswordChanged", () => {
  beforeEach(() => {
    safeSpy.mockClear();
  });

  it("notifies when the password is changed", async () => {
    await notifyPasswordChanged();

    expect(safeSpy).toHaveBeenCalledWith({
      userId: "admin",
      type: "security.password_changed",
      severity: "warning",
    });
  });

  it("does not notify when the user is not an admin", async () => {
    requireAdminSpy.mockImplementationOnce(async () => {
      throw new Error("redirect");
    });

    await expect(notifyPasswordChanged()).rejects.toThrow();
    expect(safeSpy).not.toHaveBeenCalled();
  });
});
