import { beforeEach, describe, expect, it, mock } from "bun:test";

const createSpy = mock(async (_input: unknown) => ({ id: "n-1" }));
const captureSpy = mock((_error: unknown) => {
  null;
});

mock.module("@sentry/nextjs", () => ({ captureException: captureSpy }));
mock.module("@/lib/notifications/notification-service", () => ({
  createNotification: createSpy,
}));

const { safeNotification } = await import(
  "@/lib/notifications/safe-notification"
);

const input = { userId: "admin", type: "course.published" as const };

describe("safeNotification", () => {
  beforeEach(() => {
    createSpy.mockClear();
    captureSpy.mockClear();
  });

  it("creates the notification", async () => {
    await safeNotification(input);

    expect(createSpy).toHaveBeenCalledWith(input);
    expect(captureSpy).not.toHaveBeenCalled();
  });

  it("does not throw when the creation fails", async () => {
    const error = new Error("db");
    createSpy.mockImplementationOnce(async () => {
      throw error;
    });

    await safeNotification(input);

    expect(captureSpy).toHaveBeenCalledWith(error);
  });
});
