const ADMIN_ALERT_EMAIL = process.env.ADMIN_ALERT_EMAIL || 'support@naaztechsolutions.in';
const EMAIL_FROM = process.env.EMAIL_FROM || 'NaazTech Solutions <noreply@naaztechsolutions.in>';

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

/**
 * Sends a transactional email via Resend REST API when RESEND_API_KEY is configured.
 * Falls back to structured server logging in local dev / unconfigured environments
 * so forms and orders never fail due to missing email credentials.
 */
export async function sendEmail({ to, subject, html }: EmailPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(`[email:dev-mode] Would send email to=${to} subject="${subject}"`);
    return false;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: EMAIL_FROM, to, subject, html }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error(`[email] Resend error (${res.status}):`, body);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[email] Failed to send email:', err);
    return false;
  }
}

export async function notifyInquiry({
  name,
  email,
  subject,
  message,
}: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  await Promise.allSettled([
    sendEmail({
      to: email,
      subject: `We received your inquiry — ${subject}`,
      html: `<p>Hi ${name},</p><p>Thanks for contacting <strong>NaazTech Solutions</strong>. We have received your message regarding <em>${subject}</em> and will respond within 24 hours.</p><p>— NaazTech Solutions Team</p>`,
    }),
    sendEmail({
      to: ADMIN_ALERT_EMAIL,
      subject: `[New Inquiry] ${subject} — ${name}`,
      html: `<p><strong>From:</strong> ${name} (${email})</p><p><strong>Subject:</strong> ${subject}</p><p><strong>Message:</strong></p><pre>${message}</pre>`,
    }),
  ]);
}

export async function notifyDigitalOrder({
  buyerName,
  buyerEmail,
  productTitle,
  amountInr,
  orderId,
}: {
  buyerName: string;
  buyerEmail: string;
  productTitle: string;
  amountInr: number;
  orderId: string;
}) {
  const priceLabel = amountInr === 0 ? 'Free' : `₹${amountInr}`;
  await Promise.allSettled([
    sendEmail({
      to: buyerEmail,
      subject: `Order Received: ${productTitle} (#${orderId.slice(-6)})`,
      html: `<p>Hi ${buyerName},</p><p>Thank you for ordering <strong>${productTitle}</strong> (${priceLabel}) from NaazTech Solutions.</p><p>Order ID: <code>${orderId}</code></p><p>We will send your payment &amp; download link shortly.</p>`,
    }),
    sendEmail({
      to: ADMIN_ALERT_EMAIL,
      subject: `[Digital Order] ${productTitle} (${priceLabel})`,
      html: `<p><strong>Buyer:</strong> ${buyerName} (${buyerEmail})</p><p><strong>Product:</strong> ${productTitle}</p><p><strong>Amount:</strong> ${priceLabel}</p><p><strong>Order ID:</strong> ${orderId}</p>`,
    }),
  ]);
}
