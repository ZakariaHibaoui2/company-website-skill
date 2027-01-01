import "server-only";
import fs from "node:fs";
import path from "node:path";
import { brand } from "@/site/brand";
import { inData } from "@/lib/data-dir";
import { _ } from "@/site/text/staff";

/*
  Lead notification email.
  - If SMTP_HOST, SMTP_USER, SMTP_PASS and NOTIFY_TO are set (optional SMTP_PORT, default 587; SMTP_FROM),
    the email is sent with nodemailer.
  - Otherwise it is written as an .eml file into data/outbox/ (open it with any mail client), so nothing is lost in dev.
*/
type Mail = { subject: string; text: string; replyTo?: string | null; attachmentPath?: string | null };

export async function notify(mail: Mail) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, NOTIFY_TO } = process.env;
  const from = process.env.SMTP_FROM || SMTP_USER || brand.email;
  if (SMTP_HOST && SMTP_USER && SMTP_PASS && NOTIFY_TO) {
    const nodemailer = await import("nodemailer");
    const port = Number(process.env.SMTP_PORT || 587);
    const t = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
    await t.sendMail({
      from, to: NOTIFY_TO, subject: mail.subject, text: mail.text, replyTo: mail.replyTo ?? undefined,
      attachments: mail.attachmentPath ? [{ path: mail.attachmentPath }] : undefined,
    });
    return "smtp" as const;
  }
  const dir = inData("outbox");
  fs.mkdirSync(dir, { recursive: true });
  const eml = [
    `From: ${from}`,
    `To: ${NOTIFY_TO || brand.email}`,
    mail.replyTo ? `Reply-To: ${mail.replyTo}` : null,
    `Subject: =?UTF-8?B?${Buffer.from(mail.subject).toString("base64")}?=`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    mail.text + (mail.attachmentPath ? `\n\n${_("Pièce jointe")}: ${mail.attachmentPath}` : ""),
  ].filter((l) => l !== null).join("\r\n");
  fs.writeFileSync(path.join(dir, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.eml`), eml, "utf8");
  return "outbox" as const;
}
