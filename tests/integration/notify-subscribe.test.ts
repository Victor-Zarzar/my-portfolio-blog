import { beforeEach, describe, expect, it } from "bun:test";
import {
  captureSpy,
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { notifyNewsletter } = await import("@/lib/newsletter/notify-subscribe");

describe("subscribe notification integration", () => {
  beforeEach(resetNewsletterMocks);

  it("persists the notification through the service", async () => {
    await notifyNewsletter("newsletter.subscribed", "ana@example.com");

    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "newsletter.subscribed",
        severity: "success",
        data: { email: "ana@example.com" },
        href: "/admin/newsletter",
      }),
    );
  });

  it("does not throw when persisting fails", async () => {
    insertSpy.mockImplementationOnce(() => {
      throw new Error("db down");
    });

    await notifyNewsletter("newsletter.subscribed", "ana@example.com");

    expect(captureSpy).toHaveBeenCalledTimes(1);
  });
});
