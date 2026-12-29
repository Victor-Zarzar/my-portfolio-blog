import * as Sentry from "@sentry/nextjs";

export function captureServerError(message: string, error: unknown): void {
  console.error(message, error);

  Sentry.captureException(error, {
    extra: {
      context: message,
    },
  });
}

export function reportGithubError(
  source: string,
  message: string,
  extra?: Record<string, unknown>,
) {
  Sentry.captureException(new Error(`[${source}] ${message}`), {
    tags: { source },
    extra,
  });
}
