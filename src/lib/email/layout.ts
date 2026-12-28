import { WEBSITE_URL } from "@/app/shared/config/app-config";

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const BUTTON_STYLE =
  "display:inline-block;padding:14px 24px;background:#171717;color:#ffffff;text-decoration:none;border:0;border-radius:8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;cursor:pointer;";

export function emailLayout({
  locale,
  title,
  body,
  button,
  url,
  footer,
  image,
}: {
  locale: string;
  title: string;
  body?: string;
  button: string;
  url?: string;
  footer?: string;
  image?: string;
}) {
  const action = url
    ? `<a href="${escapeHtml(url)}" style="${BUTTON_STYLE}">${button} &rarr;</a>`
    : `<form method="post" style="margin:0;"><button type="submit" style="${BUTTON_STYLE}">${button}</button></form>`;

  return `<!doctype html>
<html lang="${escapeHtml(locale)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e5e5;border-radius:12px;overflow:hidden;">
        <tr><td style="background:#171717;padding:24px 32px;">
          <p style="margin:0;font-size:18px;font-weight:700;color:#ffffff;">&lt;/&gt; Victor Zarzar</p>
          <p style="margin:4px 0 0;font-size:13px;color:#a3a3a3;">Dev Blog · Full Stack Developer</p>
        </td></tr>
        ${image ? `<tr><td><img src="${escapeHtml(image)}" alt="" width="560" style="display:block;width:100%;height:auto;"></td></tr>` : ""}
        <tr><td style="padding:32px;word-break:break-word;">
          <h1 style="margin:0 0 16px;font-size:24px;line-height:32px;color:#171717;">${escapeHtml(title)}</h1>
          ${body ? `<p style="margin:0 0 28px;font-size:16px;line-height:26px;color:#525252;">${escapeHtml(body)}</p>` : ""}
          ${action}
        </td></tr>
        <tr><td style="padding:20px 32px;border-top:1px solid #e5e5e5;font-size:12px;line-height:20px;color:#737373;">
          ${footer ? `${footer}<br>` : ""}
          <a href="${WEBSITE_URL}/${escapeHtml(locale)}/blog" style="color:#737373;">Victor Zarzar · Blog</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
