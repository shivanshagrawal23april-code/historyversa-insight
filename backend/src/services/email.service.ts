import nodemailer from "nodemailer";
import { env } from "../env.js";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter) return transporter;
  if (!env.SMTP_HOST || !env.SMTP_PORT) return null;
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });
  return transporter;
}

export async function sendEmail(opts: { to: string; subject: string; text: string; html?: string }) {
  const t = getTransporter();
  if (!t) {
    console.log("[email:dev]", opts.subject, "->", opts.to, "\n", opts.text);
    return;
  }
  await t.sendMail({ from: env.SMTP_FROM, ...opts });
}
