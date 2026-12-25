import { beforeEach, describe, expect, it, mock } from "bun:test";

const valuesSpy = mock((_values: Record<string, unknown>) => ({
  returning: async () => [{ id: "n-1" }],
}));
const captureSpy = mock((_error: unknown) => {
  null;
});

mock.module("server-only", () => ({}));
mock.module("@sentry/nextjs", () => ({ captureException: captureSpy }));
mock.module("@/lib/auth/guard", () => ({
  requireAdmin: async () => ({ user: { id: "admin" } }),
}));
mock.module("@/lib/db", () => ({
  db: { insert: () => ({ values: valuesSpy }) },
}));

const { notifyTwoFactor } = await import(
  "@/app/features/two-factor-setup-form/two-factor-notifications"
);

describe("two-factor notification integration", () => {
  beforeEach(() => {
    valuesSpy.mockClear();
    captureSpy.mockClear();
  });

  it("persists both events when the authenticator is replaced", async () => {
    await notifyTwoFactor(false);
    await notifyTwoFactor(true);

    expect(valuesSpy.mock.calls.map(([values]) => values.type)).toEqual([
      "security.two_factor_disabled",
      "security.two_factor_enabled",
    ]);
  });

  it("does not throw when the database fails", async () => {
    valuesSpy.mockImplementationOnce(() => {
      throw new Error("db");
    });

    await notifyTwoFactor(true);

    expect(captureSpy).toHaveBeenCalledTimes(1);
  });
});
