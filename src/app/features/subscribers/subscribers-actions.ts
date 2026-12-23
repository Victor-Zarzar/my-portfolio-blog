"use server";

import * as Sentry from "@sentry/nextjs";
import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/get-session";
import { db } from "@/lib/db";
import { subscribers } from "@/lib/db/schemas/subscribers";
import { unsubscribe } from "@/lib/newsletter/subscribers";

async function run(id: string, action: () => Promise<unknown>) {
  try {
    const session = await getCurrentSession();

    if (session?.user?.isAdmin !== true || !z.uuid().safeParse(id).success) {
      return { success: false };
    }

    await action();
    refresh();
    return { success: true };
  } catch (error) {
    Sentry.captureException(error);
    return { success: false };
  }
}

export async function unsubscribeSubscriber(id: string) {
  return run(id, () => unsubscribe(id));
}

export async function deleteSubscriber(id: string) {
  return run(id, () => db.delete(subscribers).where(eq(subscribers.id, id)));
}
