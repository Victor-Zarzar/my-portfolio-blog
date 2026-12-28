import * as Sentry from "@sentry/nextjs";
import { eq } from "drizzle-orm";
import { env } from "@/env/server";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schemas/auth";
import { safeNotification } from "@/lib/notifications/safe-notification";

export async function notifyNewsletter(
  type: "newsletter.subscribed" | "newsletter.unsubscribed",
  email: string,
) {
  try {
    const [admin] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, env.ADMIN_EMAIL))
      .limit(1);

    if (!admin) {
      return;
    }

    await safeNotification({
      userId: admin.id,
      type,
      severity: type === "newsletter.subscribed" ? "success" : "info",
      data: { email },
      href: "/admin/newsletter",
    });
  } catch (error) {
    Sentry.captureException(error);
  }
}
