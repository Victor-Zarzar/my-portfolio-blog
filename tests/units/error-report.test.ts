import { describe, expect, it } from "bun:test";
import type { ErrorEvent } from "@sentry/nextjs";
import { toErrorReport } from "@/lib/slack/error-report";

describe("toErrorReport", () => {
  it("should build a report without query params in the URL", () => {
    const report = toErrorReport({
      level: "error",
      event_id: "abc",
      request: { url: "https://site.com/page?token=secret#top" },
      exception: { values: [{ type: "TypeError", value: "boom" }] },
    } as ErrorEvent);

    expect(report).toEqual({
      name: "TypeError",
      message: "boom",
      stack: undefined,
      url: "https://site.com/page",
      eventId: "abc",
    });
  });

  it("should return null for non-error levels", () => {
    expect(toErrorReport({ level: "warning" } as ErrorEvent)).toBeNull();
  });

  it("should use default values when there is no exception", () => {
    const report = toErrorReport({} as ErrorEvent);

    expect(report?.name).toBe("Error");
    expect(report?.message).toBe("Error without message");
  });
});
