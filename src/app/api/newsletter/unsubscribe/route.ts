import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { DEFAULT_LOCALE, WEBSITE_URL } from "@/app/shared/config/app-config";
import { findSubscriber, unsubscribe } from "@/lib/newsletter/subscribers";
import { verifyUnsubscribe } from "@/lib/newsletter/tokens";

const COPY = {
  pt: { title: "Cancelar inscrição?", button: "Cancelar inscrição" },
  en: { title: "Unsubscribe?", button: "Unsubscribe" },
  es: { title: "¿Cancelar suscripción?", button: "Cancelar suscripción" },
} as const;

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

  const c = COPY[row.locale as keyof typeof COPY] ?? COPY.pt;

  return new NextResponse(
    `<!doctype html>
    <html lang="${row.locale}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${c.title}</title>
      </head>
      <body style="font-family:sans-serif;text-align:center;padding:64px 16px">
        <h1>${c.title}</h1>
        <form method="post">
          <button style="padding:12px 20px;cursor:pointer">${c.button}</button>
        </form>
      </body>
    </html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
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
