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

const { notifyNewsletter } = await import("@/lib/newsletter/notify-subscribe");

describe("notifyNewsletter", () => {
  beforeEach(() => {
    resetNewsletterMocks();
    safeSpy.mockClear();
  });

  it("notifies the admin about a new subscriber", async () => {
    await notifyNewsletter("newsletter.subscribed", "ana@example.com");

    expect(safeSpy).toHaveBeenCalledWith({
      userId: "admin",
      type: "newsletter.subscribed",
      severity: "success",
      data: { email: "ana@example.com" },
      href: "/admin/newsletter",
    });
  });

  it("does nothing when there is no admin", async () => {
    state.admins = [];

    await notifyNewsletter("newsletter.subscribed", "ana@example.com");

    expect(safeSpy).not.toHaveBeenCalled();
  });

  it("captures errors without throwing", async () => {
    const error = new Error("boom");
    safeSpy.mockImplementationOnce(async () => {
      throw error;
    });

    await notifyNewsletter("newsletter.subscribed", "ana@example.com");

    expect(captureSpy).toHaveBeenCalledWith(error);
  });
});
