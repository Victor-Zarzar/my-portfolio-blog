import { beforeEach, describe, expect, it } from "bun:test";
import { WEBSITE_URL } from "@/app/shared/config/app-config";
import {
  conflictSpy,
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  sendEmailSpy,
  state,
  updateSpy,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { subscribe } = await import("@/lib/newsletter/subscribers");

const input = { email: "  Ana@Example.COM ", locale: "pt" };
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

describe("subscribe", () => {
  beforeEach(resetNewsletterMocks);

  it("saves a pending subscriber with a normalized email", async () => {
    await subscribe(input);

    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "ana@example.com",
        status: "pending",
        confirmTokenHash: "token-hash",
      }),
    );
    expect(conflictSpy).toHaveBeenCalledTimes(1);
  });

  it("sends the confirmation email with the raw token", async () => {
    await subscribe(input);

    expect(sendEmailSpy).toHaveBeenCalledWith({
      email: "ana@example.com",
      locale: "pt",
      url: `${WEBSITE_URL}/api/newsletter/confirm?token=raw-token`,
    });
  });

  it("ignores an already confirmed subscriber", async () => {
    state.subscribers = [{ status: "confirmed" }];

    await subscribe(input);

    expect(insertSpy).not.toHaveBeenCalled();
    expect(sendEmailSpy).not.toHaveBeenCalled();
  });

  it("does not resend during the cooldown", async () => {
    state.subscribers = [{ status: "pending", confirmSentAt: minutesAgo(1) }];

    await subscribe(input);

    expect(insertSpy).not.toHaveBeenCalled();
    expect(sendEmailSpy).not.toHaveBeenCalled();
  });

  it.each([
    [
      "the cooldown is over",
      { status: "pending", confirmSentAt: minutesAgo(6) },
    ],
    ["the last send failed", { status: "pending", confirmSentAt: null }],
    ["the subscriber had unsubscribed", { status: "unsubscribed" }],
  ])("sends again when %s", async (_case, existing) => {
    state.subscribers = [existing];

    await subscribe(input);

    expect(sendEmailSpy).toHaveBeenCalledTimes(1);
  });

  it("releases the cooldown and rethrows when the email fails", async () => {
    sendEmailSpy.mockImplementationOnce(async () => {
      throw new Error("smtp down");
    });

    await expect(subscribe(input)).rejects.toThrow("smtp down");
    expect(updateSpy).toHaveBeenCalledWith({ confirmSentAt: null });
  });
});
