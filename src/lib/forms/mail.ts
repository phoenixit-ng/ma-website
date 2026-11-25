import nodemailer from "nodemailer";

export class MailNotConfiguredError extends Error {
  constructor() {
    super("SMTP is not configured");
    this.name = "MailNotConfiguredError";
  }
}

export type SendMail = (subject: string, fields: Record<string, string>, replyTo?: string) => Promise<void>;

/**
 * Sends a form submission to the school through its own mailbox (cPanel SMTP).
 * Settings come from SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and FORMS_TO.
 */
export const sendMail: SendMail = async (subject, fields, replyTo) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FORMS_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) throw new MailNotConfiguredError();

  const port = Number(SMTP_PORT ?? 465);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const lines = Object.entries(fields)
    .filter(([, value]) => value !== "")
    .map(([label, value]) => `${label}: ${value}`);

  await transport.sendMail({
    from: `"Manna Academy website" <${SMTP_USER}>`,
    to: FORMS_TO ?? SMTP_USER,
    replyTo: replyTo || undefined,
    subject,
    text: `${lines.join("\n")}\n\nSent from the website form at www.mannaacademy.sch.ng`,
  });
};
