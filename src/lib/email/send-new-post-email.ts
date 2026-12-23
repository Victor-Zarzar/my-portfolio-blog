import { sendEmail } from "@/lib/email/server";
import { getUnsubscribeUrl } from "../newsletter/unsubscribe-url";
import { emailLayout } from "./layout";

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

export async function sendNewPostEmail({
  subscriber,
  title,
  description,
  image,
  postUrl,
}: {
  subscriber: { id: string; email: string; locale: string };
  title: string;
  description?: string;
  image?: string;
  postUrl: string;
}) {
  const c = COPY[subscriber.locale as keyof typeof COPY] ?? COPY.pt;
  const unsubscribeUrl = getUnsubscribeUrl(subscriber.id);

  await sendEmail({
    to: subscriber.email,
    subject: `${c.subject}: ${title}`,
    text: [
      title,
      "",
      description ?? "",
      "",
      postUrl,
      "",
      `${c.unsubscribe}: ${unsubscribeUrl}`,
    ].join("\n"),
    html: emailLayout({
      locale: subscriber.locale,
      title,
      body: description,
      image,
      button: c.button,
      url: postUrl,
      footer: `<a href="${unsubscribeUrl}" style="color:#737373;">${c.unsubscribe}</a>`,
    }),
    headers: {
      "List-Unsubscribe": `<${unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
}
