import { afterEach, describe, expect, it, mock } from "bun:test";

const safeSpy = mock(async (_input: unknown) => {
  null;
});
const disableSpy = mock(async (_input: unknown) => ({ error: null }));
const enableSpy = mock(async (_input: unknown) => ({
  data: {
    method: "totp",
    totpURI: "otpauth://totp/test?secret=test",
    backupCodes: ["backup-1", "backup-2"],
  },
  error: null,
}));
const verifySpy = mock(async (_input: unknown) => ({ error: null }));

mock.module("@sentry/nextjs", () => ({
  captureException: () => {
    null;
  },
}));
mock.module("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
mock.module("@/lib/auth/auth-client", () => ({
  authClient: {
    twoFactor: {
      enable: enableSpy,
      disable: disableSpy,
      verifyTotp: verifySpy,
    },
  },
}));
mock.module("@/lib/auth/guard", () => ({
  requireAdmin: async () => ({ user: { id: "admin" } }),
}));
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: safeSpy,
}));

const { cleanup, fireEvent, render, screen, waitFor } = await import(
  "@testing-library/react"
);
const { TwoFactorSetupForm } = await import(
  "@/app/features/two-factor-setup-form/two-factor-setup-form"
);

const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

function submitPassword(openButton: string) {
  click(openButton);
  fireEvent.change(screen.getByLabelText("password.label"), {
    target: { value: "super-secret" },
  });
  click("actions.continue");
}

describe("TwoFactorSetupForm integration", () => {
  afterEach(() => {
    cleanup();
    safeSpy.mockClear();
    disableSpy.mockClear();
    enableSpy.mockClear();
  });

  it("completes the setup flow", async () => {
    render(<TwoFactorSetupForm twoFactorEnabled={false} />);
    submitPassword("status.enable");

    await screen.findByRole("button", { name: "actions.verifyAuthenticator" });
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "123456" },
    });
    click("actions.verifyAuthenticator");

    expect(await screen.findByText("backup-1")).toBeTruthy();
    expect(verifySpy).toHaveBeenCalledWith({
      code: "123456",
      trustDevice: false,
    });
    await waitFor(() =>
      expect(safeSpy).toHaveBeenCalledWith({
        userId: "admin",
        type: "security.two_factor_enabled",
        severity: "success",
      }),
    );

    click("recovery.saved");
    expect(screen.getByText("completed.title")).toBeTruthy();
  });

  it("disables before enabling when replacing the authenticator", async () => {
    render(<TwoFactorSetupForm twoFactorEnabled />);
    submitPassword("status.replaceAuthenticator");

    await screen.findByRole("button", { name: "actions.verifyAuthenticator" });
    expect(disableSpy).toHaveBeenCalledWith({ password: "super-secret" });
    expect(enableSpy).toHaveBeenCalledTimes(1);
  });
});
