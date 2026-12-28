import { beforeEach, describe, expect, it } from "bun:test";
import {
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  state,
  updateSpy,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { findSubscriber, unsubscribe } = await import(
  "@/lib/newsletter/subscribers"
);

describe("unsubscribe", () => {
  beforeEach(resetNewsletterMocks);

  it("marks as unsubscribed and notifies", async () => {
    state.updated = [{ email: "ana@example.com" }];

    await unsubscribe("s-1");

    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "unsubscribed",
        confirmTokenHash: null,
      }),
    );
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: "newsletter.unsubscribed" }),
    );
  });

  it("does not notify when nothing changed", async () => {
    await unsubscribe("s-1");

    expect(insertSpy).not.toHaveBeenCalled();
  });

  it("returns null for a missing subscriber", async () => {
    expect(await findSubscriber("nope")).toBeNull();
  });
});
