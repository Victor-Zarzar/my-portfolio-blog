import { describe, expect, it, mock } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

mock.module("@sentry/nextjs", () => ({
  captureException: () => {
    null;
  },
}));
mock.module("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
mock.module("@/lib/auth/auth-client", () => ({
  authClient: { twoFactor: {} },
}));
mock.module("@/lib/auth/guard", () => ({
  requireAdmin: async () => ({ user: { id: "admin" } }),
}));
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: async () => {
    null;
  },
}));

const { TwoFactorSetupForm } = await import(
  "@/app/features/two-factor-setup-form/two-factor-setup-form"
);

describe("TwoFactorSetupForm", () => {
  it("shows the enable action when two-factor is disabled", () => {
    const html = renderToStaticMarkup(
      <TwoFactorSetupForm twoFactorEnabled={false} />,
    );

    expect(html).toContain("status.disabled");
    expect(html).toContain("status.enable");
    expect(html).not.toContain("status.replaceAuthenticator");
  });

  it("shows the replace action when two-factor is enabled", () => {
    const html = renderToStaticMarkup(<TwoFactorSetupForm twoFactorEnabled />);

    expect(html).toContain("status.enabled");
    expect(html).toContain("status.replaceAuthenticator");
  });
});
