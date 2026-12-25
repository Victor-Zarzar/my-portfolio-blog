"use server";

import { requireAdmin } from "@/lib/auth/guard";
import { safeNotification } from "@/lib/notifications/safe-notification";

export async function notifyTwoFactor(enabled: boolean) {
  const { user } = await requireAdmin();

  await safeNotification({
    userId: user.id,
    type: enabled
      ? "security.two_factor_enabled"
      : "security.two_factor_disabled",
    severity: enabled ? "success" : "warning",
  });
}
