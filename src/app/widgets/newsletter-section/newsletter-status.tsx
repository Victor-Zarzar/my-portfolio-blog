"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";

const TOAST_ID = "newsletter-status";

export default function NewsletterStatus() {
  const t = useTranslations("Newsletter");
  const params = useSearchParams();
  const status = params.get("newsletter");

  useEffect(() => {
    if (status === "confirmed") {
      toast.success(t("confirmed"), { id: TOAST_ID });
    } else if (status === "unsubscribed") {
      toast.success(t("unsubscribed"), { id: TOAST_ID });
    } else if (status === "invalid") {
      toast.error(t("invalid"), { id: TOAST_ID });
    } else {
      return;
    }

    window.history.replaceState(null, "", window.location.pathname);
  }, [status, t]);

  return null;
}
