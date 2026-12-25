import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";

const translations = [{ locale: "en", slug: "hello", title: "Hello" }];

const afterSpy = mock((_callback: () => unknown) => {
  null;
});
const updateWhereSpy = mock(async () => {
  null;
});
const findFirstSpy = mock(
  async (): Promise<{ translations: typeof translations } | undefined> => ({
    translations,
  }),
);

const nextServer = await import("next/server");

mock.module("next/server", () => ({ ...nextServer, after: afterSpy }));
mock.module("next/cache", () => ({
  revalidatePath: mock(() => {
    null;
  }),
}));
mock.module("@/lib/auth/guard", () => ({
  requireAdmin: mock(async () => ({ user: { id: "admin" } })),
}));
mock.module("@/lib/redis/cache", () => ({
  cacheWithRedis: mock(async () => null),
  invalidatePostCache: mock(async () => {
    null;
  }),
}));
mock.module("@/lib/email/send-new-post-email", () => ({
  sendNewPostEmail: mock(async () => {
    null;
  }),
}));
mock.module("@/lib/db", () => ({
  db: {
    update: () => ({ set: () => ({ where: updateWhereSpy }) }),
    query: { posts: { findFirst: findFirstSpy } },
  },
}));
mock.module("@/lib/db/schemas/schema", () => ({
  posts: { id: "posts.id" },
  postTags: {},
  postTranslations: {},
}));
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: mock(async () => {
    null;
  }),
}));

const notifyModule = await import("@/lib/newsletter/notify-new-post");
const notifySpy = spyOn(notifyModule, "notifyNewPost").mockResolvedValue(
  undefined,
);

const { togglePublish } = await import("@/app/features/post-form/post-actions");

describe("togglePublish", () => {
  beforeEach(() => {
    afterSpy.mockClear();
    notifySpy.mockClear();
  });

  afterAll(() => {
    notifySpy.mockRestore();
  });

  it("notifies subscribers when publishing", async () => {
    const result = await togglePublish(10, true);

    expect(result.success).toBe(true);
    expect(afterSpy).toHaveBeenCalledTimes(1);

    await afterSpy.mock.calls[0]?.[0]();

    expect(notifySpy).toHaveBeenCalledWith({ postId: "10", translations });
  });

  it("does not notify when unpublishing", async () => {
    await togglePublish(10, false);

    expect(afterSpy).not.toHaveBeenCalled();
  });

  it("does not notify when the post does not exist", async () => {
    findFirstSpy.mockImplementationOnce(async () => undefined);
    await togglePublish(99, true);

    expect(afterSpy).not.toHaveBeenCalled();
  });

  it("does not notify when the update fails", async () => {
    updateWhereSpy.mockImplementationOnce(async () => {
      throw new Error("db");
    });
    const result = await togglePublish(10, true);

    expect(result.success).toBe(false);
    expect(afterSpy).not.toHaveBeenCalled();
  });
});
