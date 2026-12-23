import type { ErrorEvent, EventHint } from "@sentry/nextjs";
import type { ErrorReport } from "@/app/shared/types/error/error";

const stripQuery = (url?: string) => url?.split(/[?#]/)[0];

export function toErrorReport(
  event: ErrorEvent,
  hint?: EventHint,
): ErrorReport | null {
  if (event.level && !["error", "fatal"].includes(event.level)) {
    return null;
  }

  const exception = event.exception?.values?.at(-1);
  const original = hint?.originalException;

  return {
    name: (exception?.type ?? "Error").slice(0, 100),
    message: (
      exception?.value ??
      event.message ??
      "Error without message"
    ).slice(0, 500),
    stack:
      original instanceof Error ? original.stack?.slice(0, 1500) : undefined,
    url: stripQuery(
      event.request?.url ??
        (typeof window !== "undefined" ? window.location.href : undefined),
    )?.slice(0, 300),
    eventId: event.event_id,
  };
}
