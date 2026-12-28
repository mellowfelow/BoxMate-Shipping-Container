import nodemailer from 'nodemailer';

export interface SendMailParams {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export async function sendMail(opts: SendMailParams): Promise<{ sent: true } | { sent: false; reason: string }> {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user || 'noreply@boxmatecontainers.com.au';

  if (!host || !user || !pass) {
    console.warn('[Mailer] SMTP credentials not set. Returning graceful unconfigured status.');
    return { sent: false, reason: 'not-configured' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    await transporter.sendMail({
      from,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      replyTo: opts.replyTo,
    });

    return { sent: true };
  } catch (err: any) {
    console.error('[Mailer] Error sending email via SMTP:', err);
    return { sent: false, reason: err?.message || 'send-error' };
  }
}
