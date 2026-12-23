import { desc } from "drizzle-orm";
import { Mail } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SubscribersTable } from "@/app/features/subscribers/subscribers-table";
import FadeWrapper from "@/app/shared/wrapper/fade-wrapper";
import { AdminPageHeader } from "@/app/widgets/admin-page-header/admin-page-header";
import { getCurrentSession } from "@/lib/auth/get-session";
import { db } from "@/lib/db";
import { subscribers } from "@/lib/db/schemas/subscribers";

export default async function NewsletterPage() {
  const session = await getCurrentSession();
  if (session?.user?.isAdmin !== true) {
    notFound();
  }

  const t = await getTranslations("dashboard.newsletter-admin");

  const data = await db
    .select({
      id: subscribers.id,
      email: subscribers.email,
      locale: subscribers.locale,
      status: subscribers.status,
      createdAt: subscribers.createdAt,
    })
    .from(subscribers)
    .orderBy(desc(subscribers.createdAt));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <FadeWrapper>
        <AdminPageHeader
          icon={Mail}
          title={t("title")}
          description={t("description")}
        />
      </FadeWrapper>

      <div className="grid gap-3 sm:grid-cols-3">
        {(["confirmed", "pending", "unsubscribed"] as const).map((status) => (
          <div key={status} className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">
              {t(`status.${status}`)}
            </p>
            <p className="text-2xl font-bold">
              {data.filter((row) => row.status === status).length}
            </p>
          </div>
        ))}
      </div>

      <SubscribersTable data={data} />
    </div>
  );
}
