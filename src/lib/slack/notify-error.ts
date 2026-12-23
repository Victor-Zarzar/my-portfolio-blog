import { PROJECT_NAME } from "@/app/shared/config/app-config";
import type { ErrorReport } from "@/app/shared/types/error/error";
import { env } from "@/env/server";

const DEDUPE_MS = 5 * 60_000;
const MAX_PER_MINUTE = 10;

const recent = new Map<string, number>();
let windowStart = 0;
let sentInWindow = 0;

function shouldSend(key: string) {
  const now = Date.now();

  for (const [k, time] of recent) {
    if (now - time > DEDUPE_MS) {
      recent.delete(k);
    }
  }
  if (recent.has(key)) {
    return false;
  }

  if (now - windowStart > 60_000) {
    windowStart = now;
    sentInWindow = 0;
  }
  if (sentInWindow >= MAX_PER_MINUTE) {
    return false;
  }

  sentInWindow++;
  recent.set(key, now);
  return true;
}

const escapeSlack = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function notifySlackError(
  report: ErrorReport,
  source: "server" | "edge" | "client",
) {
  const webhook = env.SLACK_WEBHOOK_URL;
  if (!webhook) {
    return;
  }
  if (!shouldSend(`${source}:${report.name}:${report.message}`)) {
    return;
  }

  const title = `[${PROJECT_NAME}] Error on ${source} (${env.NODE_ENV})`;
  const details = [
    `*${escapeSlack(report.name)}:* ${escapeSlack(report.message)}`,
    report.url && `*URL:* ${escapeSlack(report.url)}`,
    report.eventId &&
      (env.SENTRY_ORG
        ? `<https://${env.SENTRY_ORG}.sentry.io/issues/?query=${encodeURIComponent(report.eventId)}|Open in Sentry>`
        : `*Event ID:* ${escapeSlack(report.eventId)}`),
  ]
    .filter(Boolean)
    .join("\n");

  const blocks: object[] = [
    { type: "header", text: { type: "plain_text", text: title } },
    { type: "section", text: { type: "mrkdwn", text: details } },
  ];

  if (report.stack) {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `\`\`\`${escapeSlack(report.stack)}\`\`\``,
      },
    });
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: title, blocks }),
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) {
      console.warn(`Slack webhook failed: ${res.status}`);
    }
  } catch (error) {
    console.warn("Slack webhook failed:", error);
  }
}
