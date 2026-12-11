import { isMailConfigured } from "@/lib/mailer";
import { BRAND, REGISTRATION_LINE } from "@/config/brand";

export { isMailConfigured };

const DEFAULT_URL = "https://api.resend.com/emails";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export interface OutgoingAttachment {
  filename: string;
  content: Buffer;
}

/**
 * Sends one message through Resend's REST API (no SDK dependency). Credentials come only from the environment.
 * The brand mark is set in HTML text (no image), so nothing is blocked by inboxes that hide remote or inline images.
 */
export async function sendMail(input: { to: string; subject: string; html: string; text: string; attachments?: OutgoingAttachment[] }): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.DOCUMENTS_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL;
  if (!key || !from) throw new Error("mail_not_configured");
  const replyTo = process.env.CONTACT_TO_EMAIL || BRAND.contact.email;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45_000);
  try {
    const res = await fetch(process.env.RESEND_API_URL || DEFAULT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [input.to],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.attachments?.length ? { attachments: input.attachments.map((a) => ({ filename: a.filename, content: a.content.toString("base64") })) } : {}),
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`provider_${res.status}`);
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------ templates ------------------------------ */

// Obsidian & Emerald Mist palette.
const OBSIDIAN = "#181818";
const PETROL = "#233739";
const FOREST = "#003B37";
const JADE = "#70BBA5";
const MIST = "#C9D2D0";
const MUTED = "#8E9896";

const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";

const footerText = () =>
  [BRAND.legalName, REGISTRATION_LINE, BRAND.contact.email].filter(Boolean).join("\n");

function shell(preheader: string, title: string, body: string): string {
  const email = BRAND.contact.email;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="color-scheme" content="dark light" /><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background-color:#F4F6F5;font-family:${FONT};">
<span style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;color:#F4F6F5;">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F6F5;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:${OBSIDIAN};border-radius:20px;overflow:hidden;">
<tr><td style="padding:32px 40px 26px;border-bottom:1px solid ${PETROL};">
<span style="font-family:${FONT};font-size:24px;font-weight:bold;letter-spacing:1px;color:#ffffff;">${esc(BRAND.wordmark.primary)}</span><span style="display:inline-block;width:1px;height:18px;background-color:${JADE};margin:0 12px;vertical-align:-2px;"></span><span style="font-family:${FONT};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${MIST};">${esc(BRAND.wordmark.secondary)}</span>
</td></tr>
${body}
<tr><td style="padding:22px 40px 30px;background-color:${PETROL};">
<p style="margin:0;font-size:12px;line-height:19px;color:${MIST};">${esc(BRAND.legalName)}<br />${esc(REGISTRATION_LINE)}${email ? `<br /><a href="mailto:${esc(email)}" style="color:${JADE};text-decoration:none;">${esc(email)}</a>` : ""}</p>
</td></tr>
</table></td></tr></table></body></html>`;
}

const eyebrow = (t: string) => `<tr><td style="padding:32px 40px 0;"><p style="margin:0;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${JADE};">${esc(t)}</p></td></tr>`;
const h1 = (t: string) => `<tr><td style="padding:10px 40px 0;"><h1 style="margin:0;font-family:${FONT};font-weight:normal;font-size:30px;line-height:36px;letter-spacing:-0.5px;color:#ffffff;">${esc(t)}</h1></td></tr>`;
const para = (t: string, pad = "14px 40px 0", color = MIST, size = 15) => `<tr><td style="padding:${pad};"><p style="margin:0;font-size:${size}px;line-height:${size + 9}px;color:${color};">${t}</p></td></tr>`;

export function renderOtpEmail(code: string, ttlMinutes: number) {
  const digits = code
    .split("")
    .map(
      (d, i) =>
        `${i === 3 ? `<td style="padding:0 6px;"><div style="width:10px;height:1px;background-color:${MUTED};"></div></td>` : ""}<td style="padding:0 3px;"><div style="width:44px;height:58px;line-height:58px;text-align:center;font-size:28px;font-weight:bold;color:#ffffff;background-color:${PETROL};border-radius:12px;">${d}</div></td>`,
    )
    .join("");
  const html = shell(
    `Your ${BRAND.name} verification code: ${code}`,
    `Your ${BRAND.name} verification code`,
    `${eyebrow("Private Documents · Verification")}
${h1("Your verification code")}
${para("Enter this six-digit code to confirm your email address. The documents you requested will then be sent to you.")}
<tr><td style="padding:26px 37px 4px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>${digits}</tr></table></td></tr>
${para(`The code expires in ${ttlMinutes} minutes. If you did not request it, you can ignore this email: nothing is sent without the code.`, "20px 40px 32px", MUTED, 13)}`,
  );
  const text = `${BRAND.name} - Private Documents\n\nYour verification code: ${code}\n\nEnter this code to confirm your email address; the documents you requested will then be sent to you. It expires in ${ttlMinutes} minutes.\nIf you did not request it, ignore this email: nothing is sent without the code.\n\n${footerText()}`;
  return { subject: `Your ${BRAND.name} verification code`, html, text };
}

export function renderDocumentsEmail(filenames: string[]) {
  const list = filenames
    .map((f) => `<tr><td style="padding:11px 0;border-bottom:1px solid ${PETROL};font-size:14px;line-height:20px;color:#ffffff;"><span style="color:${JADE};">&#9632;</span>&nbsp;&nbsp;${esc(f)}</td></tr>`)
    .join("");
  const html = shell(
    `Your requested documents from ${BRAND.name} are attached.`,
    `Your requested ${BRAND.name} documents`,
    `${eyebrow("Private Documents · Delivered")}
${h1("Your documents are attached")}
${para(`Thank you for verifying your email address. The documents you requested from ${esc(BRAND.name)} are attached to this message:`)}
<tr><td style="padding:16px 40px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${PETROL};">${list}</table></td></tr>
${para("These documents are provided for information and are confidential to the recipient. They are not an offer, a recommendation or advice of any kind. If you have questions, simply reply to this email.", "20px 40px 32px", MUTED, 13)}
<tr><td style="padding:0;height:4px;background-color:${FOREST};line-height:4px;font-size:4px;">&nbsp;</td></tr>`,
  );
  const text = `${BRAND.name} - Private Documents\n\nThank you for verifying your email address. The documents you requested are attached:\n\n${filenames.map((f) => `- ${f}`).join("\n")}\n\nThese documents are provided for information and are confidential to the recipient. They are not an offer, a recommendation or advice of any kind. Reply to this email with any questions.\n\n${footerText()}`;
  return { subject: `Your requested ${BRAND.name} documents`, html, text };
}
