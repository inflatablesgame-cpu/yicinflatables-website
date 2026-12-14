import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { fileURLToPath } from 'node:url';
registerHooks({ resolve(spec, ctx, next) { if (spec === '../_shared/tracking') return next(new URL('../_shared/tracking.ts', ctx.parentURL).href, ctx); return next(spec, ctx); }, load(url, ctx, next) { if (url.endsWith('.ts')) return { format: 'module', source: stripTypeScriptTypes(fs.readFileSync(fileURLToPath(url), 'utf8'), { mode: 'transform' }), shortCircuit: true }; return next(url, ctx); } });
const root = new URL('../', import.meta.url);
const source = path => fs.readFileSync(new URL(path, root), 'utf8');
const stateScript = source('src/components/TrackingState.astro').match(/<script is:inline>([\s\S]*?)<\/script>/)[1];
const session = new Map();
function tracking(url) {
  const location = new URL(url), window = {};
  vm.runInNewContext(stateScript, { window, location, URL, URLSearchParams, crypto, sessionStorage: { getItem: k => session.get(k), setItem: (k, v) => session.set(k, v) } });
  return window;
}
const initial = tracking('https://yicinflatables.com/?utm_source=google&utm_medium=cpc').yicGetTrackingContext();
const nextWindow = tracking('https://yicinflatables.com/contact/');
assert.equal(nextWindow.yicGetTrackingContext().utmSource, 'google');
assert.equal(nextWindow.yicGetTrackingContext().sessionId, initial.sessionId);
assert.equal(tracking('https://yicinflatables.com/?yic_internal=1').yicGetTrackingContext().environment, 'internal');
assert.equal(tracking('https://yicinflatables.com/?yic_internal=0').yicGetTrackingContext().environment, 'production');
assert.equal(tracking('https://abc.yicinflatables-website.pages.dev/').yicGetTrackingContext().environment, 'preview');

// Execute the actual inline contact handler with browser-independent DOM stubs.
const contact = source('src/pages/contact/index.astro').match(/<script define:vars=[^>]+>([\s\S]*?)<\/script>/)[1];
const nodes = new Map();
const node = key => { if (!nodes.has(key)) nodes.set(key, { value: '', listeners: {}, addEventListener(type, fn) { this.listeners[type] = fn; }, setCustomValidity() {}, classList: { add() {} }, querySelector: key => node(key) }); return nodes.get(key); };
const directWA = { href: 'https://wa.me/8613580380807' };
const window = { ...nextWindow, location: new URL('https://yicinflatables.com/contact/'), sessionStorage: { getItem: () => JSON.stringify({ product: 'Test slide', source: 'https://yicinflatables.com/products/inflatable-slide/test-slide/' }) } };
const document = { querySelector: node, querySelectorAll: () => [directWA], referrer: '' };
vm.runInNewContext(contact, { window, document, URL, URLSearchParams, crypto, Date, navigator: {}, email: 'sales@example.com', defaultProduct: '', defaultSourceUrl: 'https://yicinflatables.com/contact/', whatsapp: '8613580380807', formEndpoint: '/api/inquiry' });
assert.equal(node('input[name="UTM Source"]').value, 'google');
assert.equal(node('input[name="Tracking Session ID"]').value, initial.sessionId);
assert.match(decodeURIComponent(directWA.href), /Test\+slide|Test slide/);

const { onRequestPost: analytics } = await import(new URL('../functions/api/analytics.ts', import.meta.url));
const { onRequestPost: inquiry } = await import(new URL('../functions/api/inquiry.ts', import.meta.url));
const forwarded = [];
let verifies = 0, delivered = 0;
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  if (options?.method === 'GET') return Response.json({ ok: true, revision: '2026-12-14' });
  if (String(url).includes('siteverify')) { verifies++; return Response.json({ success: true }); }
  const body = JSON.parse(options.body); forwarded.push(body);
  if (body.eventType === 'form_submit_success') delivered++;
  return Response.json({ ok: true, notificationSent: true });
};
try {
  const event = { eventType: 'whatsapp_click', eventId: crypto.randomUUID(), sessionId: initial.sessionId, pageUrl: 'https://yicinflatables.com/products/', environment: 'production' };
  let response = await analytics({ request: new Request('https://yicinflatables.com/api/analytics', { method: 'POST', headers: { origin: 'https://yicinflatables.com', 'user-agent': 'Mozilla/5.0' }, body: JSON.stringify(event) }), env: { GOOGLE_SHEETS_WEBHOOK_URL: 'https://test.invalid/hook' } });
  assert.equal(response.status, 204); assert.equal(forwarded.at(-1).sessionId, initial.sessionId);
  response = await analytics({ request: new Request('https://yicinflatables.com/api/analytics', { method: 'POST', body: JSON.stringify({ ...event, pageUrl: 'https://attacker.invalid/' }) }), env: { GOOGLE_SHEETS_WEBHOOK_URL: 'https://test.invalid/hook' } });
  assert.equal(response.status, 400);
  response = await analytics({ request: new Request('https://yicinflatables.com/api/analytics', { method: 'POST', headers: { 'user-agent': 'ExampleCrawler bot' }, body: JSON.stringify(event) }), env: { GOOGLE_SHEETS_WEBHOOK_URL: 'https://test.invalid/hook' } });
  assert.equal(forwarded.at(-1).trafficClass, 'suspected_bot');
  const id = crypto.randomUUID();
  const request = (id, environment = 'production') => new Request('https://yicinflatables.com/api/inquiry', { method: 'POST', headers: { origin: 'https://yicinflatables.com', 'user-agent': 'Mozilla/5.0' }, body: new URLSearchParams({ Name: 'Synthetic offline test', Email: 'buyer@example.com', 'Inquiry ID': id, 'Tracking Session ID': initial.sessionId, 'Tracking Environment': environment, 'Form Started At': String(Date.now() - 5000), 'cf-turnstile-response': 'mock-only-token' }) });
  const env = { TURNSTILE_SECRET_KEY: 'mock-only-secret', GOOGLE_SHEETS_WEBHOOK_URL: 'https://test.invalid/hook' };
  response = await inquiry({ request: request(id), env }); assert.equal(response.status, 200);
  const beforeReplay = verifies;
  response = await inquiry({ request: request(id), env }); assert.equal((await response.json()).duplicate, true); assert.equal(verifies, beforeReplay); assert.equal(delivered, 1);
  response = await inquiry({ request: request(crypto.randomUUID(), 'internal'), env }); assert.equal((await response.json()).test, true); assert.equal(delivered, 1);
  // A lost Sheets acknowledgement is not permission to send a second notification.
  globalThis.fetch = async (url, options) => {
    if (String(url).includes('siteverify')) return Response.json({ success: true });
    if (String(url).includes('resend')) throw new Error('Backup must not run after an ambiguous Sheets result');
    throw new Error('Simulated lost acknowledgement');
  };
  response = await inquiry({ request: request(crypto.randomUUID()), env: { ...env, RESEND_API_KEY: 'mock', INQUIRY_FROM_EMAIL: 'test@example.com', INQUIRY_BACKUP_EMAIL: 'backup@example.com' } });
  assert.equal(response.status, 503);
  // The currently deployed v15 receiver has no revision and no durable IDs.
  // One lead POST only, even if its acknowledgement is lost.
  let legacyPosts = 0, legacyProbes = 0;
  globalThis.fetch = async (url, options) => {
    if (String(url).includes('siteverify')) return Response.json({ success: true });
    if (options?.method === 'GET') { legacyProbes++; return Response.json({ ok: true, service: 'YIC inquiry event receiver' }); }
    legacyPosts++;
    throw new Error('Legacy acknowledgement lost after a possible email');
  };
  const legacyEnv = { ...env, GOOGLE_SHEETS_WEBHOOK_URL: 'https://test.invalid/legacy' };
  const legacyId = crypto.randomUUID();
  response = await inquiry({ request: request(legacyId), env: legacyEnv });
  assert.equal(response.status, 503); assert.equal(legacyPosts, 1); assert.equal(legacyProbes, 1);
  response = await inquiry({ request: request(legacyId), env: legacyEnv });
  assert.equal(response.status, 503); assert.equal(legacyPosts, 1);
  await analytics({ request: new Request('https://yicinflatables.com/api/analytics', { method: 'POST', body: JSON.stringify({ ...event, environment: 'internal' }) }), env: legacyEnv });
  assert.equal(legacyPosts, 1); assert.equal(legacyProbes, 1);
} finally { globalThis.fetch = originalFetch; }

// Run Apps Script against an in-memory sheet adapter; MailApp never leaves this test.
const sheets = new Map(); let notices = 0;
function sheet(name) {
  if (!sheets.has(name)) sheets.set(name, { rows: [], getLastRow() { return this.rows.length; }, getLastColumn() { return Math.max(0, ...this.rows.map(row => row.length)); }, setFrozenRows() {}, appendRow(row) { this.rows.push(row); }, getRange(start, column, count = 1, width = 1) { const that = this; return { setValues(values) { values.forEach((row, i) => { that.rows[start - 1 + i] ??= []; row.forEach((v, j) => { that.rows[start - 1 + i][column - 1 + j] = v; }); }); }, setValue(v) { that.rows[start - 1][column - 1] = v; }, getValues() { return that.rows.slice(start - 1, start - 1 + count).map(r => r.slice(column - 1, column - 1 + width)); }, createTextFinder(id) { return { matchEntireCell() { return this; }, useRegularExpression() { return this; }, findNext() { const i = that.rows.findIndex((row, index) => index >= start - 1 && String(row[column - 1]) === id); return i < 0 ? null : { getRow: () => i + 1 }; } }; } }; } });
  return sheets.get(name);
}
const context = vm.createContext({ console, SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: name => sheets.get(name), insertSheet: sheet }), flush() {} }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) }, Utilities: { formatDate: date => date.toISOString() }, MailApp: { sendEmail() { notices++; } }, ContentService: { MimeType: { JSON: 'json' }, createTextOutput: text => ({ text, setMimeType() { return this; } }) } });
sheet('Events').rows = [['time', 'event', 'url'], ['historic-time', 'historic-event', 'historic-url']];
const historicEvents = JSON.stringify(sheets.get('Events').rows);
vm.runInContext(source('google-apps-script/YICInquiryEvents.gs'), context);
const post = data => JSON.parse(context.doPost({ postData: { contents: JSON.stringify(data) } }).text);
const lead = { eventType: 'form_submit_success', eventId: crypto.randomUUID(), inquiryId: crypto.randomUUID(), fingerprint: 'test-fingerprint', name: 'Offline test', email: 'buyer@example.com', environment: 'production', sessionId: initial.sessionId };
assert.equal(post(lead).ok, true); assert.equal(post(lead).duplicate, true); assert.equal(notices, 2); assert.equal(sheets.get('Form Submissions').rows.length, 2);
assert.equal(post({ ...lead, fingerprint: 'different' }).ok, false);
post({ eventType: 'page_view', eventId: crypto.randomUUID(), environment: 'preview', pageUrl: 'https://test.pages.dev/' });
assert.equal(sheets.get('工作表2').rows.length, 2); assert.equal(sheets.get('Events v2').rows.length, 3);
assert.equal(JSON.stringify(sheets.get('Events').rows), historicEvents);
console.log('Verified attribution, contact context, host/bot separation, inquiry replay, internal tests, and persistent receiver deduplication without network delivery.');
