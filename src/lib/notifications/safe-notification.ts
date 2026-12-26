import * as Sentry from "@sentry/nextjs";
import type { CreateNotificationInput } from "@/app/shared/types/notification/notification";
import { createNotification } from "./notification-service";

export async function safeNotification(input: CreateNotificationInput) {
  try {
    await createNotification(input);
  } catch (error) {
    Sentry.captureException(error);
  }
}
