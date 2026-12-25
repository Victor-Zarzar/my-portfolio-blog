import { beforeEach, describe, expect, it, mock } from "bun:test";

type Email = {
  to: string;
  subject: string;
  text: string;
  headers?: Record<string, string>;
};

const translations = [
  { locale: "pt", slug: "ola", title: "Olá" },
  { locale: "en", slug: "hello", title: "Hello" },
];
const subscriber = { id: "sub-1", email: "a@test.com", locale: "en" };

const delivered = new Set<string>();
const callbacks: Array<() => unknown> = [];
const sendEmailSpy = mock(async (_email: Email) => {
  null;
});

const nextServer = await import("next/server");

mock.module("next/server", () => ({
  ...nextServer,
  after: (callback: () => unknown) => callbacks.push(callback),
}));
mock.module("next/cache", () => ({
  revalidatePath: mock(() => {
    null;
  }),
}));
mock.module("@/env/server", () => ({
  env: { BETTER_AUTH_SECRET: "test-secret" },
}));
mock.module("@/lib/auth/guard", () => ({
  requireAdmin: async () => ({ user: { id: "admin" } }),
}));
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: mock(async () => {
    null;
  }),
}));
mock.module("@/lib/redis/cache", () => ({
  cacheWithRedis: mock(async () => null),
  invalidatePostCache: mock(async () => {
    null;
  }),
}));
mock.module("@/lib/email/server", () => ({ sendEmail: sendEmailSpy }));
mock.module("@/lib/db", () => ({
  db: {
    update: () => ({
      set: () => ({
        where: async () => {
          null;
        },
      }),
    }),
    query: { posts: { findFirst: async () => ({ translations }) } },
    select: () => ({
      from: () => ({
        leftJoin: () => ({
          where: () => ({ limit: async () => [subscriber] }),
        }),
      }),
    }),
    insert: () => ({
      values: (row: { postId: string; subscriberId: string }) => ({
        onConflictDoNothing: () => ({
          returning: async () => {
            const key = `${row.postId}:${row.subscriberId}`;
            if (delivered.has(key)) {
              return [];
            }
            delivered.add(key);
            return [row];
          },
        }),
      }),
    }),
    delete: () => ({
      where: async () => delivered.clear(),
    }),
  },
}));

const { togglePublish } = await import("@/app/features/post-form/post-actions");

async function publish() {
  await togglePublish(10, true);
  for (const callback of callbacks.splice(0)) {
    await callback();
  }
}

describe("publish post integration", () => {
  beforeEach(() => {
    delivered.clear();
    callbacks.length = 0;
    sendEmailSpy.mockClear();
  });

  it("emails the subscriber in their locale with an unsubscribe link", async () => {
    await publish();

    expect(sendEmailSpy).toHaveBeenCalledTimes(1);

    const email = sendEmailSpy.mock.calls[0]?.[0];
    expect(email?.to).toBe("a@test.com");
    expect(email?.subject).toBe("New post on the blog: Hello");
    expect(email?.text).toContain("/en/blog/hello");
    expect(email?.headers?.["List-Unsubscribe"]).toContain(
      "/api/newsletter/unsubscribe?id=sub-1&sig=",
    );
  });

  it("does not send twice when the post is republished", async () => {
    await publish();
    await togglePublish(10, false);
    await publish();

    expect(sendEmailSpy).toHaveBeenCalledTimes(1);
  });

  it("retries on the next publish when sending fails", async () => {
    sendEmailSpy.mockImplementationOnce(async () => {
      throw new Error("smtp");
    });

    await publish();
    await publish();

    expect(sendEmailSpy).toHaveBeenCalledTimes(2);
  });
});
