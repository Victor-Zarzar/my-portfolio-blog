import { sendEmail } from "@/lib/email/server";
import { getUnsubscribeUrl } from "../newsletter/unsubscribe-url";

const COPY = {
  pt: {
    subject: "Novo post no blog",
    button: "Ler o post",
    unsubscribe: "Cancelar inscrição",
  },
  en: {
    subject: "New post on the blog",
    button: "Read the post",
    unsubscribe: "Unsubscribe",
  },
  es: {
    subject: "Nuevo post en el blog",
    button: "Leer el post",
    unsubscribe: "Cancelar suscripción",
  },
} as const;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendNewPostEmail({
  subscriber,
  title,
  postUrl,
}: {
  subscriber: { id: string; email: string; locale: string };
  title: string;
  postUrl: string;
}) {
  const c = COPY[subscriber.locale as keyof typeof COPY] ?? COPY.pt;
  const unsubscribeUrl = getUnsubscribeUrl(subscriber.id);

  await sendEmail({
    to: subscriber.email,
    subject: `${c.subject}: ${title}`,
    text: [title, "", postUrl, "", `${c.unsubscribe}: ${unsubscribeUrl}`].join(
      "\n",
    ),
    html: `
      <div style="max-width:520px;margin:0 auto;padding:40px 16px;font-family:Arial,Helvetica,sans-serif;">
        <h1 style="font-size:24px;color:#171717;">${escapeHtml(title)}</h1>
        <a href="${postUrl}" style="display:inline-block;padding:12px 20px;background-color:#171717;color:#ffffff;text-decoration:none;border-radius:8px;">${c.button}</a>
        <p style="margin-top:32px;font-size:13px;">
          <a href="${unsubscribeUrl}" style="color:#737373;">${c.unsubscribe}</a>
        </p>
      </div>
    `,
    headers: {
      "List-Unsubscribe": `<${unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
}
