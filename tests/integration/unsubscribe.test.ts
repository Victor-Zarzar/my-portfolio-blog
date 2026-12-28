import { beforeEach, describe, expect, it } from "bun:test";
import { NextRequest } from "next/server";
import { DEFAULT_LOCALE, WEBSITE_URL } from "@/app/shared/config/app-config";
import {
  captureSpy,
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  state,
  updateSpy,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { GET, POST } = await import("@/app/api/newsletter/unsubscribe/route");

const url = (sig: string) =>
  `http://localhost/api/newsletter/unsubscribe?id=s-1&sig=${sig}`;

const post = (body = "", sig = "valid-sig") =>
  new NextRequest(url(sig), { method: "POST", body });

const blog = (locale: string, status: string) =>
  new URL(`/${locale}/blog?newsletter=${status}`, WEBSITE_URL).toString();

describe("/api/newsletter/unsubscribe", () => {
  beforeEach(() => {
    resetNewsletterMocks();
    state.subscribers = [{ id: "s-1", locale: "en" }];
    state.updated = [{ email: "ana@example.com" }];
  });

  it("GET shows the page without unsubscribing", async () => {
    const response = await GET(new NextRequest(url("valid-sig")));

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(updateSpy).not.toHaveBeenCalled();
  });

  it("GET redirects when the signature is invalid", async () => {
    const response = await GET(new NextRequest(url("forged")));

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      blog(DEFAULT_LOCALE, "invalid"),
    );
  });

  it("POST unsubscribes, notifies and redirects", async () => {
    const response = await POST(post());

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(blog("en", "unsubscribed"));
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: "newsletter.unsubscribed" }),
    );
  });

  it("POST answers 200 to one-click unsubscribe", async () => {
    const response = await POST(post("List-Unsubscribe=One-Click"));

    expect(response.status).toBe(200);
    expect(updateSpy).toHaveBeenCalledTimes(1);
  });

  it("POST does not unsubscribe with an invalid signature", async () => {
    await POST(post("", "forged"));

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it("POST returns 500 and reports errors", async () => {
    updateSpy.mockImplementationOnce(() => {
      throw new Error("db down");
    });

    const response = await POST(post());

    expect(response.status).toBe(500);
    expect(captureSpy).toHaveBeenCalledTimes(1);
  });
});
