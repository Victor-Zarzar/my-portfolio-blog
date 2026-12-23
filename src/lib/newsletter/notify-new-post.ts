import * as Sentry from "@sentry/nextjs";
import { and, eq, isNull } from "drizzle-orm";
import { WEBSITE_URL } from "@/app/shared/config/app-config";
import { db } from "@/lib/db";
import { newsletter } from "@/lib/db/schemas/newsletter";
import { subscribers } from "@/lib/db/schemas/subscribers";
import { sendNewPostEmail } from "@/lib/email/send-new-post-email";

type Translation = {
  locale: string;
  slug: string;
  title: string;
  description?: string;
};

export async function notifyNewPost({
  postId,
  photo,
  translations,
}: {
  postId: string;
  photo?: string | null;
  translations: Translation[];
}) {
  const fallback =
    translations.find((t) => t.locale === "pt") ?? translations[0];

  if (!fallback) {
    return;
  }

  const pending = await db
    .select({
      id: subscribers.id,
      email: subscribers.email,
      locale: subscribers.locale,
    })
    .from(subscribers)
    .leftJoin(
      newsletter,
      and(
        eq(newsletter.subscriberId, subscribers.id),
        eq(newsletter.postId, postId),
      ),
    )
    .where(and(eq(subscribers.status, "confirmed"), isNull(newsletter.postId)))
    .limit(50);

  for (const subscriber of pending) {
    const claimed = await db
      .insert(newsletter)
      .values({ postId, subscriberId: subscriber.id })
      .onConflictDoNothing()
      .returning();

    if (claimed.length === 0) {
      continue;
    }

    const translation =
      translations.find((t) => t.locale === subscriber.locale) ?? fallback;

    try {
      await sendNewPostEmail({
        subscriber,
        title: translation.title,
        description: translation.description,
        image: photo ? new URL(photo, WEBSITE_URL).toString() : undefined,
        postUrl: `${WEBSITE_URL}/${translation.locale}/blog/${translation.slug}`,
      });
    } catch (error) {
      Sentry.captureException(error);
      await db
        .delete(newsletter)
        .where(
          and(
            eq(newsletter.postId, postId),
            eq(newsletter.subscriberId, subscriber.id),
          ),
        );
    }
  }
}
