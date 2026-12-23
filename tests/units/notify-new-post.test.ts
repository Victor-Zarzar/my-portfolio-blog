import { beforeEach, describe, expect, it, mock } from "bun:test";

const sendSpy = mock(async (_input: unknown) => {
  null;
});
const deleteWhereSpy = mock(async () => {
  null;
});
let claimed: unknown[] = [];

mock.module("drizzle-orm", () => ({
  and: mock(() => ({})),
  eq: mock(() => ({})),
  isNull: mock(() => ({})),
}));
mock.module("@sentry/nextjs", () => ({
  captureException: mock(() => {
    null;
  }),
}));
mock.module("@/lib/db/schemas/newsletter", () => ({ newsletter: {} }));
mock.module("@/lib/db/schemas/subscribers", () => ({ subscribers: {} }));
mock.module("@/lib/email/send-new-post-email", () => ({
  sendNewPostEmail: sendSpy,
}));
mock.module("@/lib/db", () => ({
  db: {
    select: () => ({
      from: () => ({
        leftJoin: () => ({
          where: () => ({
            limit: async () => [{ id: "1", email: "a@test.com", locale: "en" }],
          }),
        }),
      }),
    }),
    insert: () => ({
      values: () => ({
        onConflictDoNothing: () => ({ returning: async () => claimed }),
      }),
    }),
    delete: () => ({ where: deleteWhereSpy }),
  },
}));

const input = {
  postId: "10",
  translations: [
    { locale: "pt", slug: "ola", title: "Olá" },
    { locale: "en", slug: "hello", title: "Hello" },
  ],
};

async function run() {
  const { notifyNewPost } = await import("@/lib/newsletter/notify-new-post");
  await notifyNewPost(input);
}

describe("notifyNewPost", () => {
  beforeEach(() => {
    sendSpy.mockClear();
    deleteWhereSpy.mockClear();
    claimed = [{}];
  });

  it("sends the post in the subscriber locale", async () => {
    await run();

    expect(sendSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Hello",
        postUrl: expect.stringContaining("/en/blog/hello"),
      }),
    );
  });

  it("does not send when the delivery is already claimed", async () => {
    claimed = [];
    await run();

    expect(sendSpy).not.toHaveBeenCalled();
  });

  it("releases the claim when sending fails", async () => {
    sendSpy.mockImplementationOnce(async () => {
      throw new Error("smtp");
    });
    await run();

    expect(deleteWhereSpy).toHaveBeenCalledTimes(1);
  });
});
