import { identifier, sameOriginRequest, trafficContext, hasPersistentReceiver } from '../_shared/tracking';
interface Env {
  GOOGLE_SHEETS_WEBHOOK_URL?: string;
}

type AnalyticsEvent = {
  eventType: string;
  eventId?: string;
  environment?: string;
  pageUrl?: string;
  sourceUrl?: string;
  referrer?: string;
  linkLabel?: string;
  targetUrl?: string;
  product?: string;
  sessionId?: string;
  initialLandingPage?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  gclid?: string;
  msclkid?: string;
  statusCode?: string;
  reason?: string;
  channel?: string;
};

const allowedEvents = new Set([
  'page_view',
  'whatsapp_click',
  'quote_click',
  'email_click',
  'form_start',
  'form_blocked',
  'form_submit_attempt',
  'form_submit_success',
  'form_submit_error',
]);

function cleanText(value: unknown, maxLength = 500) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanEvent(value: unknown): AnalyticsEvent | null {
  if (!value || typeof value !== 'object') return null;
  const input = value as Record<string, unknown>;
  const eventType = cleanText(input.eventType, 60);
  if (!allowedEvents.has(eventType)) return null;
  return {
    eventType,
    eventId: identifier(input.eventId) || crypto.randomUUID(),
    environment: input.environment === 'internal' ? 'internal' : '',
    pageUrl: cleanText(input.pageUrl),
    sourceUrl: cleanText(input.sourceUrl),
    referrer: cleanText(input.referrer),
    linkLabel: cleanText(input.linkLabel, 160),
    targetUrl: cleanText(input.targetUrl),
    product: cleanText(input.product, 200),
    sessionId: cleanText(input.sessionId, 100),
    initialLandingPage: cleanText(input.initialLandingPage),
    utmSource: cleanText(input.utmSource, 200),
    utmMedium: cleanText(input.utmMedium, 200),
    utmCampaign: cleanText(input.utmCampaign, 300),
    utmTerm: cleanText(input.utmTerm, 300),
    utmContent: cleanText(input.utmContent, 300),
    gclid: cleanText(input.gclid, 300),
    msclkid: cleanText(input.msclkid, 300),
    statusCode: cleanText(input.statusCode, 10),
    reason: cleanText(input.reason, 100),
    channel: cleanText(input.channel, 40),
  };
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!sameOriginRequest(context.request)) return Response.json({ ok: false, error: 'Invalid origin.' }, { status: 403 });
  if (!context.env.GOOGLE_SHEETS_WEBHOOK_URL) {
    return Response.json({ ok: false, error: 'Analytics is not configured.' }, { status: 503 });
  }

  let event: AnalyticsEvent | null = null;
  try {
    event = cleanEvent(await context.request.json());
  } catch {
    return Response.json({ ok: false, error: 'Invalid analytics payload.' }, { status: 400 });
  }
  if (!event) return Response.json({ ok: false, error: 'Unsupported event.' }, { status: 400 });

  // The inquiry endpoint records the verified lead and sends notifications.
  // The browser also emits this event for its funnel, but forwarding it would
  // create a second, empty lead and send a duplicate notification email.
  if (event.eventType === 'form_submit_success') return new Response(null, { status: 204 });

  const traffic = trafficContext(context.request, event.environment === 'internal');
  try {
    const page = new URL(event.pageUrl || '');
    if (page.host !== new URL(context.request.url).host) return Response.json({ ok: false, error: 'Page host does not match request.' }, { status: 400 });
  } catch { return Response.json({ ok: false, error: 'Invalid page URL.' }, { status: 400 }); }

  // Legacy receivers cannot separate environments or retain audit columns.
  // Do not pollute their production sheet; structured audit rows activate only
  // after the versioned receiver has been deployed.
  if ((traffic.environment !== 'production' || traffic.trafficClass === 'suspected_bot') && !await hasPersistentReceiver(context.env.GOOGLE_SHEETS_WEBHOOK_URL)) {
    console.info(JSON.stringify({ eventId: event.eventId, environment: traffic.environment, trafficClass: traffic.trafficClass, exclusionReason: traffic.exclusionReason, receiver: 'legacy_or_unknown' }));
    return new Response(null, { status: 204 });
  }

  let response: Response;
  try {
    response = await fetch(context.env.GOOGLE_SHEETS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        ...event,
        ...traffic,
        receivedAt: new Date().toISOString(),
        country: context.request.cf?.country || '',
      }),
    });
  } catch {
    return Response.json({ ok: false, error: 'Analytics delivery failed.' }, { status: 502 });
  }
  const result = await response.json().catch(() => null) as { ok?: boolean } | null;
  if (!response.ok || result?.ok !== true) {
    return Response.json({ ok: false, error: 'Analytics delivery failed.' }, { status: 502 });
  }
  return new Response(null, { status: 204 });
};
