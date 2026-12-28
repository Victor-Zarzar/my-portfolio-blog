import { mock } from "bun:test";
import { user } from "@/lib/db/schemas/auth";

type Row = Record<string, unknown>;

export const state = {
  admins: [] as Row[],
  subscribers: [] as Row[],
  updated: [] as Row[],
};

export const insertSpy = mock((_values: Row) => {
  null;
});
export const conflictSpy = mock(async (_config: unknown) => {
  null;
});
export const updateSpy = mock((_values: Row) => {
  null;
});
export const sendEmailSpy = mock(async (_input: unknown) => {
  null;
});
export const captureSpy = mock((_error: unknown) => {
  null;
});
export const verifyUnsubscribeSpy = mock((_id: string, sig: string) => {
  return sig === "valid-sig";
});

const db = {
  select: () => ({
    from: (table: unknown) => ({
      where: () => ({
        limit: async () => (table === user ? state.admins : state.subscribers),
      }),
    }),
  }),
  insert: () => ({
    values: (values: Row) => {
      insertSpy(values);
      return {
        onConflictDoUpdate: conflictSpy,
        returning: async () => [{ id: "n-1" }],
      };
    },
  }),
  update: () => ({
    set: (values: Row) => {
      updateSpy(values);
      return {
        where: () =>
          Object.assign(Promise.resolve(), {
            returning: async () => state.updated,
          }),
      };
    },
  }),
};

export function installNewsletterMocks() {
  mock.module("server-only", () => ({}));
  mock.module("@sentry/nextjs", () => ({ captureException: captureSpy }));
  mock.module("@/env/server", () => ({
    env: {
      ADMIN_EMAIL: "admin@example.com",
      GOOGLE_RECAPTCHA_SECRET_KEY: "secret",
    },
  }));
  mock.module("@/lib/db", () => ({ db }));
  mock.module("@/lib/email/send-newsletter-confirmation-email", () => ({
    sendNewsletterConfirmationEmail: sendEmailSpy,
  }));
  mock.module("@/lib/email/unsubscribe", () => ({
    unsubscribePage: (locale: string) => `<html lang="${locale}"></html>`,
  }));
  mock.module("@/lib/newsletter/tokens", () => ({
    createToken: () => ({ token: "raw-token", hash: "token-hash" }),
    hashToken: (token: string) => `hash:${token}`,
    verifyUnsubscribe: verifyUnsubscribeSpy,
  }));
}

export function resetNewsletterMocks() {
  state.admins = [{ id: "admin" }];
  state.subscribers = [];
  state.updated = [];

  for (const spy of [
    insertSpy,
    conflictSpy,
    updateSpy,
    sendEmailSpy,
    captureSpy,
    verifyUnsubscribeSpy,
  ]) {
    spy.mockClear();
  }
}
