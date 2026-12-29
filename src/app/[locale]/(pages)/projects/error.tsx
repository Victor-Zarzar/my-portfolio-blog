"use client";

import * as Sentry from "@sentry/nextjs";
import { useTranslations } from "next-intl";
import { startTransition, useEffect } from "react";
import GridSection from "@/app/shared/wrapper/grid-wrapper";
import { useRouter } from "@/i18n/navigation";

export default function ProjectsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Projects");
  const router = useRouter();

  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <GridSection>
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <p>{t("unavailable")}</p>
        <button type="button" onClick={retry} className="underline">
          {t("retry")}
        </button>
      </div>
    </GridSection>
  );
}
