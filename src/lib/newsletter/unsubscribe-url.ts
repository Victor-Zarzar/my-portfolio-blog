import { WEBSITE_URL } from "@/app/shared/config/app-config";
import { signUnsubscribe } from "./tokens";

export function getUnsubscribeUrl(subscriberId: string) {
  const params = new URLSearchParams({
    id: subscriberId,
    sig: signUnsubscribe(subscriberId),
  });

  return `${WEBSITE_URL}/api/newsletter/unsubscribe?${params}`;
}
