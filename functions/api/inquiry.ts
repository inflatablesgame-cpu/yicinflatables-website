import { digest, identifier, sameOriginRequest, trafficContext, hasPersistentReceiver } from '../_shared/tracking';

interface Env {
  GOOGLE_SHEETS_WEBHOOK_URL?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  INQUIRY_FROM_EMAIL?: string;
  INQUIRY_BACKUP_EMAIL?: string;
}

const fields = ['Name', 'Company', 'Email', 'Phone / WhatsApp', 'Buyer Type', 'Country', 'Product', 'Quantity', 'Destination', 'Timeline', 'Requirements', 'Source page URL', 'Initial Landing Page', 'UTM Source', 'UTM Medium', 'UTM Campaign', 'UTM Term', 'UTM Content', 'GCLID', 'MSCLKID'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+()\d\s.-]+$/;

function cleanText(value: unknown, maxLength = 4000) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

async function verifyTurnstile(token: string, secret: string, remoteIp: string) {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set('remoteip', remoteIp);
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json().catch(() => null) as { success?: boolean } | null;
    return response.ok && result?.success === true;
  } catch {
    return false;
  }
}

type SheetDelivery = { recorded: boolean; notificationSent: boolean; duplicate?: boolean; ambiguous?: boolean; legacyUnknown?: boolean };

async function deliverToSheet(payload: Record<string, unknown>, webhookUrl: string): Promise<SheetDelivery> {
  const body = JSON.stringify(payload);
  const persistentIdempotency = await hasPersistentReceiver(webhookUrl);
  const attempts = persistentIdempotency ? 2 : 1;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
        signal: controller.signal,
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; notificationSent?: boolean; duplicate?: boolean } | null;
      if (response.ok && result?.ok === true) {
        return { recorded: true, notificationSent: result.notificationSent !== false, duplicate: result.duplicate === true };
      }
    } catch {
      // Only the versioned receiver promises durable inquiry-ID deduplication.
      // A legacy/unknown receiver may have sent email before a lost response.
    } finally { clearTimeout(timeout); }
  }
  return { recorded: false, notificationSent: false, ambiguous: true, legacyUnknown: !persistentIdempotency };
}

async function deliverToBackupEmail(payload: Record<string, unknown>, env: Env) {
  if (!env.RESEND_API_KEY || !env.INQUIRY_FROM_EMAIL || !env.INQUIRY_BACKUP_EMAIL) return false;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
        'Idempotency-Key': String(payload.inquiryId),
      },
      body: JSON.stringify({
        from: env.INQUIRY_FROM_EMAIL,
        to: [env.INQUIRY_BACKUP_EMAIL],
        reply_to: payload.email || undefined,
        subject: `YIC inquiry: ${payload.product || 'Commercial inflatables'}`,
        text: [
          `Name: ${payload.name || ''}`,
          `Email: ${payload.email || ''}`,
          `Phone / WhatsApp: ${payload.phone || ''}`,
          `Company: ${payload.company || ''}`,
          `Buyer type: ${payload.buyerType || ''}`,
          `Country: ${payload.country || ''}`,
          `Product: ${payload.product || ''}`,
          `Quantity: ${payload.quantity || ''}`,
          `Destination: ${payload.destination || ''}`,
          `Timeline: ${payload.timeline || ''}`,
          `Source page: ${payload.sourceUrl || ''}`,
          `Initial landing page: ${payload.initialLandingPage || ''}`,
          `Campaign: ${[payload.utmSource, payload.utmMedium, payload.utmCampaign].filter(Boolean).join(' / ')}`,
          '',
          `Requirements:\n${payload.requirements || ''}`,
        ].join('\n'),
      }),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

// Per-isolate replay protection complements the persistent Apps Script inquiry ID.
// It is intentionally not represented as a globally consistent Cloudflare store.
const completed = new Map<string, { fingerprint: string; body: Record<string, unknown>; at: number }>();
const pending = new Map<string, { fingerprint: string; task: Promise<Response> }>();

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!sameOriginRequest(context.request)) return Response.json({ ok: false, error: 'Invalid origin.' }, { status: 403 });
  if (!context.env.TURNSTILE_SECRET_KEY) {
    return Response.json({ ok: false, error: 'Spam protection is not configured.' }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await context.request.formData();
  } catch {
    return Response.json({ ok: false, error: 'Invalid form submission.' }, { status: 400 });
  }

  const turnstileToken = cleanText(formData.get('cf-turnstile-response'), 4096);
  const honeypot = cleanText(formData.get('Website'), 200);
  const startedAt = Number(cleanText(formData.get('Form Started At'), 30));
  const elapsed = Date.now() - startedAt;
  if (honeypot || !turnstileToken || !Number.isFinite(startedAt) || elapsed < 2500 || elapsed > 2 * 60 * 60 * 1000) {
    return Response.json({ ok: false, error: 'Spam verification failed.' }, { status: 403 });
  }
  const inquiry = Object.fromEntries(fields.map((field) => [field, cleanText(formData.get(field))]));
  const contactMethod = cleanText(formData.get('Contact Method'));
  if (!inquiry.Email && !inquiry['Phone / WhatsApp'] && contactMethod) {
    if (emailPattern.test(contactMethod)) inquiry.Email = contactMethod;
    else if (phonePattern.test(contactMethod) && contactMethod.replace(/\D/g, '').length >= 7 && contactMethod.replace(/\D/g, '').length <= 15) inquiry['Phone / WhatsApp'] = contactMethod;
  }
  if (!inquiry.Name || (!inquiry.Email && !inquiry['Phone / WhatsApp'])) {
    return Response.json({ ok: false, error: 'Name and either email or WhatsApp are required.' }, { status: 400 });
  }
  if (inquiry.Email && !emailPattern.test(inquiry.Email)) {
    return Response.json({ ok: false, error: 'Enter a valid work email.' }, { status: 400 });
  }
  if (inquiry['Phone / WhatsApp']) {
    const phoneDigits = inquiry['Phone / WhatsApp'].replace(/\D/g, '');
    if (!phonePattern.test(inquiry['Phone / WhatsApp']) || phoneDigits.length < 7 || phoneDigits.length > 15) {
      return Response.json({ ok: false, error: 'Enter a valid WhatsApp number.' }, { status: 400 });
    }
  }

  const inquiryId = identifier(formData.get('Inquiry ID')) || crypto.randomUUID();
  const sessionId = identifier(formData.get('Tracking Session ID'));
  const fingerprint = await digest(JSON.stringify(inquiry));
  const replayKey = inquiryId + ':' + fingerprint;
  for (const [key, value] of completed) if (Date.now() - value.at > 24 * 60 * 60 * 1000) completed.delete(key);
  const previous = completed.get(replayKey);
  if (previous) return Response.json({ ...previous.body, duplicate: true }, { status: previous.body.ok === false ? 503 : 200 });
  const inFlight = pending.get(replayKey);
  if (inFlight) return (await inFlight.task).clone();
  const verified = await verifyTurnstile(
    turnstileToken,
    context.env.TURNSTILE_SECRET_KEY,
    context.request.headers.get('CF-Connecting-IP') || '',
  );
  if (!verified) return Response.json({ ok: false, error: 'Spam verification failed.' }, { status: 403 });

  const traffic = trafficContext(context.request, formData.get('Tracking Environment') === 'internal');
  // Preview and explicitly marked internal tests verify the challenge but never
  // create sales enquiries or send notifications.
  if (traffic.environment !== 'production') return Response.json({ ok: true, test: true, recorded: false, notificationSent: false, channel: traffic.environment });

  const payload = {
    eventType: 'form_submit_success',
    eventId: inquiryId,
    inquiryId,
    fingerprint,
    sessionId,
    ...traffic,
    receivedAt: new Date().toISOString(),
    pageUrl: new URL(context.request.url).origin + '/contact/',
    sourceUrl: inquiry['Source page URL'],
    product: inquiry.Product,
    name: inquiry.Name,
    company: inquiry.Company,
    email: inquiry.Email,
    phone: inquiry['Phone / WhatsApp'],
    buyerType: inquiry['Buyer Type'],
    country: inquiry.Country,
    quantity: inquiry.Quantity,
    destination: inquiry.Destination,
    timeline: inquiry.Timeline,
    requirements: inquiry.Requirements,
    initialLandingPage: inquiry['Initial Landing Page'],
    utmSource: inquiry['UTM Source'],
    utmMedium: inquiry['UTM Medium'],
    utmCampaign: inquiry['UTM Campaign'],
    utmTerm: inquiry['UTM Term'],
    utmContent: inquiry['UTM Content'],
    gclid: inquiry.GCLID,
    msclkid: inquiry.MSCLKID,
    countryCode: context.request.cf?.country || '',
  };
  const deliveryTask = (async () => {
    const sheetDelivery = context.env.GOOGLE_SHEETS_WEBHOOK_URL
      ? await deliverToSheet(payload, context.env.GOOGLE_SHEETS_WEBHOOK_URL)
      : { recorded: false, notificationSent: false, ambiguous: false };
    // An ambiguous Sheets timeout may have already saved and notified the lead.
    // Do not send a second channel notification until its outcome is known.
    if (sheetDelivery.ambiguous) {
      if (!sheetDelivery.legacyUnknown) return Response.json({ ok: false, retrySafe: true, error: 'We could not confirm delivery. Please retry; your request ID has been kept.' }, { status: 503 });
      const body = { ok: false, error: 'We could not confirm delivery. To avoid a duplicate enquiry, this request will not be automatically resent. Please contact sales on WhatsApp and include your request details.' };
      completed.set(replayKey, { fingerprint, body, at: Date.now() });
      return Response.json(body, { status: 503 });
    }
    const deliveredToEmail = !sheetDelivery.duplicate && (!sheetDelivery.recorded || !sheetDelivery.notificationSent)
      ? await deliverToBackupEmail(payload, context.env)
      : false;
    if (!sheetDelivery.recorded && !deliveredToEmail) return Response.json({ ok: false, error: 'The inquiry service is temporarily unavailable.' }, { status: 502 });
    const body = {
      ok: true, recorded: sheetDelivery.recorded, duplicate: sheetDelivery.duplicate || false,
      channel: sheetDelivery.recorded ? deliveredToEmail ? 'sheets+email' : 'sheets' : 'email',
      notificationSent: sheetDelivery.notificationSent || deliveredToEmail,
    };
    completed.set(replayKey, { fingerprint, body, at: Date.now() });
    return Response.json(body);
  })();
  pending.set(replayKey, { fingerprint, task: deliveryTask });
  try { return (await deliveryTask).clone(); } finally { pending.delete(replayKey); }

};
