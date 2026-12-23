import { describe, expect, it, mock } from "bun:test";

mock.module("@/env/server", () => ({
  env: { BETTER_AUTH_SECRET: "test-secret" },
}));

describe("newsletter tokens", () => {
  it("creates a token and its hash", async () => {
    const { createToken, hashToken } = await import("@/lib/newsletter/tokens");
    const { token, hash } = createToken();

    expect(hash).toBe(hashToken(token));
    expect(hash).not.toBe(token);
  });

  it("accepts only the signature of the same subscriber", async () => {
    const { signUnsubscribe, verifyUnsubscribe } = await import(
      "@/lib/newsletter/tokens"
    );
    const signature = signUnsubscribe("user-1");

    expect(verifyUnsubscribe("user-1", signature)).toBe(true);
    expect(verifyUnsubscribe("user-2", signature)).toBe(false);
    expect(verifyUnsubscribe("user-1", "invalid")).toBe(false);
  });
});
