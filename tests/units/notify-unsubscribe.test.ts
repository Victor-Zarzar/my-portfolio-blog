import { beforeEach, describe, expect, it, mock } from "bun:test";
import {
  captureSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  state,
} from "@/app/shared/helpers/newsletter-mocks";

const safeSpy = mock(async (_input: unknown) => {
  null;
});

installNewsletterMocks();
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: safeSpy,
}));

const { unsubscribe } = await import("@/lib/newsletter/subscribers");

describe("unsubscribe notification", () => {
  beforeEach(() => {
    resetNewsletterMocks();
    safeSpy.mockClear();
    state.updated = [{ email: "ana@example.com" }];
  });

  it("notifies the admin when someone unsubscribes", async () => {
    await unsubscribe("s-1");

    expect(safeSpy).toHaveBeenCalledWith({
      userId: "admin",
      type: "newsletter.unsubscribed",
      severity: "info",
      data: { email: "ana@example.com" },
      href: "/admin/newsletter",
    });
  });

  it("does not notify when already unsubscribed", async () => {
    state.updated = [];

    await unsubscribe("s-1");

    expect(safeSpy).not.toHaveBeenCalled();
  });

  it("does not notify when there is no admin", async () => {
    state.admins = [];

    await unsubscribe("s-1");

    expect(safeSpy).not.toHaveBeenCalled();
  });

  it("does not fail the unsubscribe when the notification fails", async () => {
    const error = new Error("boom");
    safeSpy.mockImplementationOnce(async () => {
      throw error;
    });

    await expect(unsubscribe("s-1")).resolves.toBeUndefined();
    expect(captureSpy).toHaveBeenCalledWith(error);
  });
});
