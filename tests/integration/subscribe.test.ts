import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import {
  captureSpy,
  insertSpy,
  installNewsletterMocks,
  resetNewsletterMocks,
  sendEmailSpy,
} from "@/app/shared/helpers/newsletter-mocks";

installNewsletterMocks();

const { POST } = await import("@/app/api/newsletter/subscribe/route");

const valid = { success: true, score: 0.9, action: "newsletter_subscribe" };
let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, "fetch">>;

function captcha(data: object) {
  fetchSpy.mockImplementation((async () =>
    Response.json(data)) as unknown as typeof fetch);
}

function request(body: unknown, token: string | null = "captcha-token") {
  return new Request("http://localhost/api/newsletter/subscribe", {
    method: "POST",
    headers: token ? { "x-captcha-response": token } : {},
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const body = { email: "ana@example.com", locale: "pt" };

describe("POST /api/newsletter/subscribe", () => {
  beforeEach(() => {
    resetNewsletterMocks();
    fetchSpy = spyOn(globalThis, "fetch");
    captcha(valid);
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it("saves the subscriber and sends the email", async () => {
    const response = await POST(request(body));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(insertSpy).toHaveBeenCalledTimes(1);
    expect(sendEmailSpy).toHaveBeenCalledTimes(1);
  });

  it("rejects a request without captcha", async () => {
    const response = await POST(request(body, null));

    expect(response.status).toBe(403);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([
    ["failure", { ...valid, success: false }],
    ["low score", { ...valid, score: 0.4 }],
    ["wrong action", { ...valid, action: "login" }],
  ])("rejects a captcha with %s", async (_case, data) => {
    captcha(data);

    const response = await POST(request(body));

    expect(response.status).toBe(403);
    expect(insertSpy).not.toHaveBeenCalled();
  });

  it.each([
    ["invalid email", { ...body, email: "ana" }],
    ["unknown locale", { ...body, locale: "xx" }],
    ["malformed JSON", "{"],
  ])("returns 400 for %s", async (_case, payload) => {
    const response = await POST(request(payload));

    expect(response.status).toBe(400);
    expect(insertSpy).not.toHaveBeenCalled();
  });

  it("returns 500 and reports when the email fails", async () => {
    sendEmailSpy.mockImplementationOnce(async () => {
      throw new Error("smtp down");
    });

    const response = await POST(request(body));

    expect(response.status).toBe(500);
    expect(captureSpy).toHaveBeenCalledTimes(1);
  });
});
