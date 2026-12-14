export const productionHosts = new Set(['yicinflatables.com', 'www.yicinflatables.com']);

export function trafficContext(request: Request, internal = false) {
  const hostname = new URL(request.url).hostname;
  const ua = request.headers.get('user-agent') || '';
  // An auditable heuristic, not proof that all other visitors are human.
  const cf = (request as Request & { cf?: { botManagement?: { verifiedBot?: boolean } } }).cf;
  const bot = cf?.botManagement?.verifiedBot === true || /bot\b|crawler|spider|headless|lighthouse|pagespeed|playwright|selenium/i.test(ua);
  const environment = !productionHosts.has(hostname) ? 'preview' : internal ? 'internal' : 'production';
  return { environment, trafficClass: bot ? 'suspected_bot' : 'unclassified', exclusionReason: bot ? 'verified_bot_or_user_agent' : environment === 'production' ? '' : environment };
}

export function sameOriginRequest(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Non-browser clients are classified separately.
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

export function identifier(value: unknown) {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{16,100}$/.test(value) ? value : '';
}

export async function digest(value: string) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].map(n => n.toString(16).padStart(2, '0')).join('');
}

const receiverCapabilities = new Map<string, { persistentIdempotency: boolean; expiresAt: number }>();

export async function hasPersistentReceiver(webhookUrl: string): Promise<boolean> {
  const cached = receiverCapabilities.get(webhookUrl);
  if (cached && cached.expiresAt > Date.now()) return cached.persistentIdempotency;
  let persistentIdempotency = false;
  try {
    const response = await fetch(webhookUrl, { method: 'GET', signal: AbortSignal.timeout(2000) });
    const result = await response.json().catch(() => null) as { revision?: string } | null;
    persistentIdempotency = response.ok && result?.revision === '2026-12-14';
  } catch { /* Unknown receiver is treated as legacy: never replay a lead POST. */ }
  receiverCapabilities.set(webhookUrl, { persistentIdempotency, expiresAt: Date.now() + 5 * 60 * 1000 });
  return persistentIdempotency;
}

