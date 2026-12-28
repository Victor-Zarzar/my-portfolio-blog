import { beforeEach, describe, expect, it } from "bun:test";
import { NextRequest } from "next/server";
import {
  captureSpy,
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  state,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { POST } = await import("@/app/api/newsletter/unsubscribe/route");

const request = () =>
  new NextRequest(
    "http://localhost/api/newsletter/unsubscribe?id=s-1&sig=valid-sig",
    { method: "POST", body: "List-Unsubscribe=One-Click" },
  );

describe("unsubscribe notification integration", () => {
  beforeEach(() => {
    resetNewsletterMocks();
    state.subscribers = [{ id: "s-1", locale: "pt" }];
    state.updated = [{ email: "ana@example.com" }];
  });

  it("persists the notification through the service", async () => {
    await POST(request());

    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "newsletter.unsubscribed",
        severity: "info",
        data: { email: "ana@example.com" },
        href: "/admin/newsletter",
      }),
    );
  });

  it("does not persist when nothing changed", async () => {
    state.updated = [];

    await POST(request());

    expect(insertSpy).not.toHaveBeenCalled();
  });

  it("still answers 200 when persisting fails", async () => {
    insertSpy.mockImplementationOnce(() => {
      throw new Error("db down");
    });

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(captureSpy).toHaveBeenCalledTimes(1);
  });
});
