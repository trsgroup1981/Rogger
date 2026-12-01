import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envCandidates = [
  path.join(__dirname, '.env'),
  path.resolve(__dirname, '../.env')
];

for (const envPath of envCandidates) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

export const DEFAULT_RECIPIENT = 'roggerapperales@gmail.com';

function getMailConfig() {
  const to = (process.env.MAIL_TO || DEFAULT_RECIPIENT).trim() || DEFAULT_RECIPIENT;
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || to).trim();
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;
  const from = (process.env.MAIL_FROM || `Rogger Apparels <${user}>`).trim();

  return { to, from, host, port, secure, user, pass };
}

export function isMailerConfigured() {
  const cfg = getMailConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass);
}

export function getMailerStatus() {
  const cfg = getMailConfig();
  return {
    configured: isMailerConfigured(),
    recipient: cfg.to,
    host: cfg.host,
    port: cfg.port,
    sender: cfg.user
  };
}

let cachedTransporter = null;
let cachedKey = '';

function getTransporter() {
  const cfg = getMailConfig();
  if (!cfg.host || !cfg.user || !cfg.pass) {
    return null;
  }

  const key = `${cfg.host}:${cfg.port}:${cfg.secure}:${cfg.user}:${cfg.pass}`;
  if (cachedTransporter && cachedKey === key) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    }
  });
  cachedKey = key;
  return cachedTransporter;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends an email notification to roggerapperales@gmail.com when a user submits an inquiry or interest request.
 */
export async function sendInquiryNotification(inquiry, product = null) {
  const cfg = getMailConfig();
  const transporter = getTransporter();

  if (!transporter) {
    const reason = 'SMTP credentials not configured (set SMTP_PASS / GMAIL_APP_PASSWORD in backend/.env).';
    console.warn(`[Mailer] Skipping inquiry email for #${inquiry.id}: ${reason}`);
    return { sent: false, skipped: true, reason, recipient: cfg.to };
  }

  const interests = inquiry.vertical ? inquiry.vertical : 'Not specified';
  const productLine = product
    ? `${product.title} (${product.category} | ${product.fabric_composition} | ${product.gsm} | MOQ: ${product.moq})`
    : null;

  const subjectPrefix = inquiry.vertical
    ? `[Rogger Apparels - ${inquiry.vertical}]`
    : '[Rogger Apparels Inquiry]';

  const mailSubject = `${subjectPrefix} ${inquiry.subject}`;

  const textLines = [
    'New Customer Interest / Inquiry Received',
    '=======================================',
    `Inquiry ID: #${inquiry.id}`,
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone || 'Not provided'}`,
    `Interested In: ${interests}`,
    productLine ? `Selected Product: ${productLine}` : null,
    `Subject: ${inquiry.subject}`,
    `Submitted At: ${inquiry.created_at}`,
    '',
    'Message:',
    inquiry.message
  ].filter((line) => line !== null);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background: #1B4332; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #D4A373; margin-bottom: 4px;">Rogger Apparels Pvt Ltd</div>
        <h2 style="margin: 0; font-size: 20px; font-weight: 600;">New Customer Interest / Inquiry (#${escapeHtml(inquiry.id)})</h2>
      </div>
      <div style="padding: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #6b7280; width: 140px; vertical-align: top;">Name</td>
            <td style="padding: 8px 0; font-weight: 600;">${escapeHtml(inquiry.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Email</td>
            <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(inquiry.email)}" style="color: #1B4332;">${escapeHtml(inquiry.email)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Phone</td>
            <td style="padding: 8px 0;">${escapeHtml(inquiry.phone || 'Not provided')}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Interested In</td>
            <td style="padding: 8px 0; font-weight: 600; color: #1B4332;">${escapeHtml(interests)}</td>
          </tr>
          ${
            productLine
              ? `<tr>
                  <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Product</td>
                  <td style="padding: 8px 0;">${escapeHtml(productLine)}</td>
                </tr>`
              : ''
          }
          <tr>
            <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Subject</td>
            <td style="padding: 8px 0; font-weight: 500;">${escapeHtml(inquiry.subject)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Submitted At</td>
            <td style="padding: 8px 0;">${escapeHtml(inquiry.created_at)}</td>
          </tr>
        </table>

        <div style="margin-top: 20px; padding: 16px; background: #f9fafb; border-radius: 8px; border: 1px solid #e5e7eb;">
          <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 8px;">Message</div>
          <div style="font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(inquiry.message)}</div>
        </div>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: cfg.from,
      to: cfg.to,
      replyTo: inquiry.email,
      subject: mailSubject,
      text: textLines.join('\n'),
      html
    });

    console.log(`[Mailer] Sent inquiry #${inquiry.id} notification to ${cfg.to} (messageId=${info.messageId})`);
    return { sent: true, skipped: false, messageId: info.messageId, recipient: cfg.to };
  } catch (err) {
    console.error(`[Mailer] Failed to send inquiry #${inquiry.id} email to ${cfg.to}:`, err);
    return { sent: false, skipped: false, reason: err.message, recipient: cfg.to };
  }
}

/**
 * Sends an email notification to roggerapperales@gmail.com when a user subscribes to fabric updates.
 */
export async function sendNewsletterNotification(subscriberEmail) {
  const cfg = getMailConfig();
  const transporter = getTransporter();

  if (!transporter) {
    const reason = 'SMTP credentials not configured (set SMTP_PASS / GMAIL_APP_PASSWORD in backend/.env).';
    console.warn(`[Mailer] Skipping newsletter notification for ${subscriberEmail}: ${reason}`);
    return { sent: false, skipped: true, reason, recipient: cfg.to };
  }

  try {
    const info = await transporter.sendMail({
      from: cfg.from,
      to: cfg.to,
      replyTo: subscriberEmail,
      subject: `[Rogger Apparels] New Fabric Updates Subscriber: ${subscriberEmail}`,
      text: `A visitor subscribed to Rogger Apparels Fabric Updates.\n\nSubscriber Email: ${subscriberEmail}\nTimestamp: ${new Date().toISOString()}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
          <div style="background: #1B4332; color: #ffffff; padding: 16px 20px;">
            <h3 style="margin: 0; font-size: 16px;">New Fabric Updates Subscriber</h3>
          </div>
          <div style="padding: 20px; font-size: 14px; color: #1f2937;">
            <p style="margin: 0 0 8px;">A visitor subscribed to Rogger Apparels updates:</p>
            <p style="margin: 0; font-weight: 600;"><a href="mailto:${escapeHtml(subscriberEmail)}" style="color: #1B4332;">${escapeHtml(subscriberEmail)}</a></p>
          </div>
        </div>
      `
    });

    console.log(`[Mailer] Sent newsletter notification for ${subscriberEmail} to ${cfg.to}`);
    return { sent: true, skipped: false, messageId: info.messageId, recipient: cfg.to };
  } catch (err) {
    console.error(`[Mailer] Failed to send newsletter notification to ${cfg.to}:`, err);
    return { sent: false, skipped: false, reason: err.message, recipient: cfg.to };
  }
}
