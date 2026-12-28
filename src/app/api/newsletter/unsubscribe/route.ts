import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { DEFAULT_LOCALE, WEBSITE_URL } from "@/app/shared/config/app-config";
import { unsubscribePage } from "@/lib/email/unsubscribe";
import { findSubscriber, unsubscribe } from "@/lib/newsletter/subscribers";
import { verifyUnsubscribe } from "@/lib/newsletter/tokens";

async function getSubscriber(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  const sig = request.nextUrl.searchParams.get("sig");

  if (!id || !sig || !verifyUnsubscribe(id, sig)) {
    return null;
  }

  return findSubscriber(id);
}

function redirectToBlog(locale: string, status: string) {
  return NextResponse.redirect(
    new URL(`/${locale}/blog?newsletter=${status}`, WEBSITE_URL),
    303,
  );
}

export async function GET(request: NextRequest) {
  const row = await getSubscriber(request);

  if (!row) {
    return redirectToBlog(DEFAULT_LOCALE, "invalid");
  }

  return new NextResponse(unsubscribePage(row.locale), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function POST(request: NextRequest) {
  try {
    const row = await getSubscriber(request);

    if (!row) {
      return redirectToBlog(DEFAULT_LOCALE, "invalid");
    }

    const body = await request.text();
    await unsubscribe(row.id);

    if (body.includes("List-Unsubscribe=One-Click")) {
      return new NextResponse(null, { status: 200 });
    }

    return redirectToBlog(row.locale, "unsubscribed");
  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
