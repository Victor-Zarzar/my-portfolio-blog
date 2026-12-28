import { beforeEach, describe, expect, it } from "bun:test";
import { NextRequest } from "next/server";
import { DEFAULT_LOCALE, WEBSITE_URL } from "@/app/shared/config/app-config";
import {
  captureSpy,
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  state,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { GET } = await import("@/app/api/newsletter/confirm/route");

const request = (query: string) =>
  new NextRequest(`http://localhost/api/newsletter/confirm${query}`);

const blog = (locale: string, status: string) =>
  new URL(`/${locale}/blog?newsletter=${status}`, WEBSITE_URL).toString();

describe("GET /api/newsletter/confirm", () => {
  beforeEach(resetNewsletterMocks);

  it("confirms, notifies and redirects", async () => {
    state.subscribers = [
      { id: "s-1", locale: "en", confirmSentAt: new Date() },
    ];
    state.updated = [{ email: "ana@example.com" }];

    const response = await GET(request("?token=abc"));

    expect(response.headers.get("location")).toBe(blog("en", "confirmed"));
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: "newsletter.subscribed" }),
    );
  });

  it.each(["", "?token=unknown"])(
    "redirects as invalid for query '%s'",
    async (query) => {
      const response = await GET(request(query));

      expect(response.headers.get("location")).toBe(
        blog(DEFAULT_LOCALE, "invalid"),
      );
    },
  );

  it("reports errors and redirects as invalid", async () => {
    state.subscribers = [
      {
        get confirmSentAt(): Date {
          throw new Error("db down");
        },
      },
    ];

    const response = await GET(request("?token=abc"));

    expect(captureSpy).toHaveBeenCalledTimes(1);
    expect(response.headers.get("location")).toBe(
      blog(DEFAULT_LOCALE, "invalid"),
    );
  });
});
