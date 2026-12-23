import { sendEmail } from "@/lib/email/server";
import { emailLayout } from "./layout";

const COPY = {
  pt: {
    subject: "Confirme sua inscrição",
    title: "Confirme sua inscrição",
    body: "Clique no botão abaixo para confirmar e receber um e-mail a cada novo post do blog.",
    button: "Confirmar inscrição",
    footer:
      "Este link expira em 48 horas. Se você não se inscreveu, ignore este e-mail.",
  },
  en: {
    subject: "Confirm your subscription",
    title: "Confirm your subscription",
    body: "Click the button below to confirm and get an email for every new blog post.",
    button: "Confirm subscription",
    footer:
      "This link expires in 48 hours. If you did not subscribe, you can safely ignore this email.",
  },
  es: {
    subject: "Confirma tu suscripción",
    title: "Confirma tu suscripción",
    body: "Haz clic en el botón de abajo para confirmar y recibir un correo con cada nuevo post del blog.",
    button: "Confirmar suscripción",
    footer:
      "Este enlace caduca en 48 horas. Si no te suscribiste, puedes ignorar este correo.",
  },
} as const;

export async function sendNewsletterConfirmationEmail({
  email,
  locale,
  url,
}: {
  email: string;
  locale: string;
  url: string;
}) {
  const c = COPY[locale as keyof typeof COPY] ?? COPY.pt;

  await sendEmail({
    to: email,
    subject: c.subject,
    text: [c.title, "", c.body, "", url, "", c.footer].join("\n"),
    html: emailLayout({
      locale,
      title: c.title,
      body: c.body,
      button: c.button,
      url,
      footer: c.footer,
    }),
  });
}
