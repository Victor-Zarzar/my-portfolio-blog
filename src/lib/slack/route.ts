import { NextResponse } from "next/server";
import { RateLimiterMemory } from "rate-limiter-flexible";
import * as z from "zod";
import { notifySlackError } from "@/lib/slack/notify-error";

const reportSchema = z.object({
  name: z.string().max(100),
  message: z.string().max(500),
  stack: z.string().max(1500).optional(),
  url: z.string().max(300).optional(),
  eventId: z
    .string()
    .regex(/^[a-f0-9]{32}$/)
    .optional(),
});

const rateLimiter = new RateLimiterMemory({ points: 5, duration: 60 });

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return false;
  }
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return new NextResponse(null, { status: 403 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  try {
    await rateLimiter.consume(ip);
  } catch {
    return new NextResponse(null, { status: 429 });
  }

  const parsed = reportSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return new NextResponse(null, { status: 400 });
  }

  await notifySlackError(parsed.data, "client");
  return new NextResponse(null, { status: 204 });
}
