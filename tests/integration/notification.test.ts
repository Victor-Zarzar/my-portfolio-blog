import { beforeEach, describe, expect, it, mock } from "bun:test";

const insertSpy = mock((_values: Record<string, unknown>) => ({
  returning: async () => [{ id: "n-1" }],
}));
const whereSpy = mock(async (_condition: unknown) => {
  null;
});
const revalidateSpy = mock((_path: string, _type: string) => {
  null;
});
const requireAdminSpy = mock(async () => ({ user: { id: "admin" } }));

mock.module("server-only", () => ({}));
mock.module("@sentry/nextjs", () => ({
  captureException: mock(() => {
    null;
  }),
}));
mock.module("next/cache", () => ({ revalidatePath: revalidateSpy }));
mock.module("@/lib/auth/guard", () => ({ requireAdmin: requireAdminSpy }));
mock.module("@/lib/db", () => ({
  db: {
    insert: () => ({ values: insertSpy }),
    update: () => ({ set: () => ({ where: whereSpy }) }),
  },
}));

const { safeNotification } = await import(
  "@/lib/notifications/safe-notification"
);
const { markAllNotificationsAsReadAction, markNotificationAsReadAction } =
  await import("@/app/features/admin-notifications/notification-actions");

describe("notifications integration", () => {
  beforeEach(() => {
    insertSpy.mockClear();
    whereSpy.mockClear();
    revalidateSpy.mockClear();
  });

  it("persists a notification through the service", async () => {
    await safeNotification({
      userId: "admin",
      type: "post.published",
      severity: "success",
      data: { title: "Hello" },
      href: "/admin/posts",
    });

    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "post.published",
        data: { title: "Hello" },
        href: "/admin/posts",
      }),
    );
  });

  it("marks one notification as read and revalidates", async () => {
    await markNotificationAsReadAction("n-1");

    expect(whereSpy).toHaveBeenCalledTimes(1);
    expect(revalidateSpy).toHaveBeenCalledWith(
      "/[locale]/admin/notifications",
      "page",
    );
  });

  it("marks all notifications as read", async () => {
    await markAllNotificationsAsReadAction();

    expect(whereSpy).toHaveBeenCalledTimes(1);
  });

  it("rejects an empty id", async () => {
    await expect(markNotificationAsReadAction("")).rejects.toThrow();
    expect(whereSpy).not.toHaveBeenCalled();
  });

  it("does not update when the user is not an admin", async () => {
    requireAdminSpy.mockImplementationOnce(async () => {
      throw new Error("redirect");
    });

    await expect(markAllNotificationsAsReadAction()).rejects.toThrow();
    expect(whereSpy).not.toHaveBeenCalled();
  });
});
