import { beforeEach, describe, expect, it } from "bun:test";
import {
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  state,
  updateSpy,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { confirmSubscription } = await import("@/lib/newsletter/subscribers");

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);
const pending = { id: "s-1", locale: "en", confirmSentAt: hoursAgo(1) };

describe("confirmSubscription", () => {
  beforeEach(resetNewsletterMocks);

  it.each([
    ["the token is unknown", []],
    ["the token expired", [{ ...pending, confirmSentAt: hoursAgo(49) }]],
    ["there is no send date", [{ ...pending, confirmSentAt: null }]],
  ])("returns null when %s", async (_case, rows) => {
    state.subscribers = rows;

    expect(await confirmSubscription("abc")).toBeNull();
    expect(updateSpy).not.toHaveBeenCalled();
    expect(insertSpy).not.toHaveBeenCalled();
  });

  it("confirms the subscriber and notifies the admin", async () => {
    state.subscribers = [pending];
    state.updated = [{ email: "ana@example.com" }];

    expect(await confirmSubscription("abc")).toEqual({ locale: "en" });
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "confirmed",
        confirmTokenHash: null,
        unsubscribedAt: null,
      }),
    );
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: "newsletter.subscribed" }),
    );
  });

  it("does not notify twice when another request confirmed first", async () => {
    state.subscribers = [pending];

    expect(await confirmSubscription("abc")).toEqual({ locale: "en" });
    expect(insertSpy).not.toHaveBeenCalled();
  });
});
