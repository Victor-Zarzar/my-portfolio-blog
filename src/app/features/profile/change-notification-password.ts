"use server";

import { requireAdmin } from "@/lib/auth/guard";
import { safeNotification } from "@/lib/notifications/safe-notification";

export async function notifyPasswordChanged() {
  const { user } = await requireAdmin();

  await safeNotification({
    userId: user.id,
    type: "security.password_changed",
    severity: "warning",
  });
}
