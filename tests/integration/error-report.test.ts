import { afterAll, beforeEach, describe, expect, it, mock } from "bun:test";
import { POST } from "@/lib/slack/route";

mock.module("@/env/server", () => ({
  env: {
    NODE_ENV: "production",
    SLACK_WEBHOOK_URL: "test-url-slack",
  },
}));

function createRequest(
  body: unknown,
  ip: string,
  origin = "http://localhost:3000",
) {
  return {
    headers: new Map([
      ["host", "localhost:3000"],
      ["origin", origin],
      ["x-forwarded-for", ip],
    ]),
    json: async () => body,
  } as unknown as Request;
}

describe("POST /api/error-report", () => {
  const originalFetch = globalThis.fetch;
  const fetchMock = mock(() => Promise.resolve(new Response("ok")));
  const report = { name: "TypeError", message: "integration" };

  beforeEach(() => {
    fetchMock.mockClear();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("should notify Slack successfully", async () => {
    const response = await POST(
      createRequest({ ...report, message: "success" }, "192.168.1.1"),
    );

    expect(response.status).toBe(204);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should block requests from another origin", async () => {
    const response = await POST(
      createRequest(report, "192.168.1.2", "https://evil.com"),
    );

    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("should return error for invalid data", async () => {
    const response = await POST(
      createRequest({ name: "Error" }, "192.168.1.3"),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("should return 429 error when rate limit is exceeded", async () => {
    for (let i = 0; i < 5; i++) {
      await POST(createRequest(report, "192.168.1.100"));
    }

    const response = await POST(createRequest(report, "192.168.1.100"));

    expect(response.status).toBe(429);
  });
});
