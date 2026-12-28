import { emailLayout } from "./layout";

const COPY = {
  pt: { title: "Cancelar inscrição?", button: "Cancelar inscrição" },
  en: { title: "Unsubscribe?", button: "Unsubscribe" },
  es: { title: "¿Cancelar suscripción?", button: "Cancelar suscripción" },
} as const;

export function unsubscribePage(locale: string) {
  const c = COPY[locale as keyof typeof COPY] ?? COPY.pt;

  return emailLayout({
    locale,
    title: c.title,
    button: c.button,
  });
}
