import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  setSystemTime,
} from "bun:test";

mock.module("@/env/server", () => ({
  env: {
    NODE_ENV: "production",
    SLACK_WEBHOOK_URL: "test-url-slack",
  },
}));

const modulePath = "@/lib/slack/notify-error?unit";
const { notifySlackError } = (await import(
  modulePath
)) as typeof import("@/lib/slack/notify-error");

describe("notifySlackError", () => {
  const originalFetch = globalThis.fetch;
  const fetchMock = mock(() => Promise.resolve(new Response("ok")));
  let now = Date.now();

  beforeEach(() => {
    now += 60 * 60_000;
    setSystemTime(now);
    fetchMock.mockClear();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
    setSystemTime();
  });

  it("should send the error to Slack", async () => {
    await notifySlackError({ name: "Error", message: "send" }, "server");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should not send the same error twice", async () => {
    const report = { name: "Error", message: "duplicate" };

    await notifySlackError(report, "server");
    await notifySlackError(report, "server");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should send at most 10 errors per minute", async () => {
    for (let i = 0; i < 11; i++) {
      await notifySlackError(
        { name: "Error", message: `limit-${i}` },
        "server",
      );
    }

    expect(fetchMock).toHaveBeenCalledTimes(10);
  });

  it("should not throw when the webhook request fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network"));

    await expect(
      notifySlackError({ name: "Error", message: "offline" }, "server"),
    ).resolves.toBeUndefined();
  });
});
