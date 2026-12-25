import { beforeEach, describe, expect, it, mock } from "bun:test";

const valuesSpy = mock((_values: Record<string, unknown>) => ({
  returning: async () => [{ id: "n-1" }],
}));
const setSpy = mock((_values: { readAt: Date }) => ({ where: whereSpy }));
const whereSpy = mock(async (_condition: unknown) => {
  null;
});

mock.module("server-only", () => ({}));
mock.module("drizzle-orm", () => ({
  and: (...args: unknown[]) => args,
  eq: (column: unknown, value: unknown) => ({ column, value }),
  isNull: (column: unknown) => ({ isNull: column }),
}));
mock.module("@/lib/db/schemas/notification", () => ({
  notification: { id: "id", userId: "userId", readAt: "readAt" },
}));
mock.module("@/lib/db", () => ({
  db: {
    insert: () => ({ values: valuesSpy }),
    update: () => ({ set: setSpy }),
  },
}));

const {
  createNotification,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} = await import("@/lib/notifications/notification-service");

describe("notification service", () => {
  beforeEach(() => {
    valuesSpy.mockClear();
    setSpy.mockClear();
    whereSpy.mockClear();
  });

  it("creates a notification with default values", async () => {
    const result = await createNotification({
      userId: "admin",
      type: "post.published",
    });

    expect(result).toEqual({ id: "n-1" });
    expect(valuesSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "admin",
        type: "post.published",
        severity: "info",
        data: null,
        href: null,
      }),
    );
  });

  it("marks only the unread notification of the user", async () => {
    await markNotificationAsRead({ notificationId: "n-1", userId: "admin" });

    expect(setSpy.mock.calls[0]?.[0].readAt).toBeInstanceOf(Date);
    expect(whereSpy).toHaveBeenCalledWith([
      { column: "id", value: "n-1" },
      { column: "userId", value: "admin" },
      { isNull: "readAt" },
    ]);
  });

  it("marks all unread notifications of the user", async () => {
    await markAllNotificationsAsRead("admin");

    expect(whereSpy).toHaveBeenCalledWith([
      { column: "userId", value: "admin" },
      { isNull: "readAt" },
    ]);
  });
});
