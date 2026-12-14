/**
 * Receiver revision 2026-12-14. Deploy this revision before the website release.
 * Keeps 工作表2 and historic Events unchanged. Events v2 holds structured signals.
 * Inquiry IDs persist in Form Submissions and prevent duplicate rows/notifications.
 */
const NOTIFICATION_EMAILS = ['inflatablesgame@gmail.com', 'lanna@yicinflatables.com'];
const TARGET_SHEET_NAME = '工作表2';
const STRUCTURED_EVENTS_SHEET_NAME = 'Events v2';
const HEADERS = ['统计时间', '事件类型', '访问页面', '来源页面/按钮', '访客IP国家'];
const EVENT_HEADERS = ['Timestamp', 'Event ID', 'Session ID', 'Event Type', 'Environment', 'Traffic Class', 'Exclusion Reason', 'Page URL', 'Source URL', 'Referrer', 'Product', 'Link Label', 'Target URL', 'Country', 'Initial Landing Page', 'UTM Source', 'UTM Medium', 'UTM Campaign', 'UTM Term', 'UTM Content', 'GCLID', 'MSCLKID', 'Status', 'Reason', 'Channel'];
const INQUIRY_HEADERS = ['Timestamp', 'Name', 'Email', 'Phone / WhatsApp', 'Company', 'Buyer Type', 'Country', 'Product', 'Quantity', 'Destination', 'Timeline', 'Requirements', 'Source Page URL', 'Visitor Country', 'Initial Landing Page', 'UTM Source', 'UTM Medium', 'UTM Campaign', 'Inquiry ID', 'Fingerprint', 'Session ID', 'Environment', 'UTM Term', 'UTM Content', 'GCLID', 'MSCLKID', 'Notification Status'];
function doGet() { return reply_({ ok: true, service: 'YIC inquiry event receiver', revision: '2026-12-14' }); }
function safeCell_(value) {
  const text = value == null ? '' : String(value);
  return /^[=+@-]/.test(text) ? "'" + text : text;
}
function sheet_(name, headers) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  // Only initialise empty sheets or append new headers. Existing header meanings
  // and historical rows stay intact, and ordinary events do not rewrite headers.
  const columns = sheet.getLastColumn();
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  } else if (columns < headers.length) {
    sheet.getRange(1, columns + 1, 1, headers.length - columns).setValues([headers.slice(columns)]);
  }
  return sheet;
}
function findId_(sheet, column, id) {
  if (!id || sheet.getLastRow() < 2) return null;
  return sheet.getRange(2, column, sheet.getLastRow() - 1, 1).createTextFinder(id).matchEntireCell(true).useRegularExpression(false).findNext();
}
function appendEvent_(data, timestamp) {
  const sheet = sheet_(STRUCTURED_EVENTS_SHEET_NAME, EVENT_HEADERS);
  if (data.eventId && findId_(sheet, 2, String(data.eventId))) return false;
  const values = [timestamp, data.eventId, data.sessionId, data.eventType, data.environment || 'production', data.trafficClass || 'unclassified', data.exclusionReason, data.pageUrl, data.sourceUrl, data.referrer, data.product, data.linkLabel, data.targetUrl, data.countryCode || data.country, data.initialLandingPage, data.utmSource, data.utmMedium, data.utmCampaign, data.utmTerm, data.utmContent, data.gclid, data.msclkid, data.statusCode, data.reason, data.channel];
  sheet.appendRow(values.map(safeCell_));
  return true;
}
function appendLegacy_(data, timestamp) {
  if ((data.environment || 'production') !== 'production' || data.trafficClass === 'suspected_bot') return;
  let source = data.eventType === 'page_view' ? data.referrer : [data.linkLabel, data.sourceUrl || data.referrer, data.statusCode, data.reason].filter(Boolean).join(' | ');
  sheet_(TARGET_SHEET_NAME, HEADERS).appendRow([timestamp, data.eventType, data.pageUrl, source, data.countryCode || data.country].map(safeCell_));
}
function doPost(e) {
  let locked = false;
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData) return reply_({ ok: false, error: 'No post data' });
    const data = JSON.parse(e.postData.contents || '{}');
    const supported = ['page_view', 'whatsapp_click', 'quote_click', 'email_click', 'form_start', 'form_blocked', 'form_submit_attempt', 'form_submit_error', 'form_submit_success'];
    if (supported.indexOf(data.eventType) < 0) return reply_({ ok: false, error: 'Unsupported event type' });
    locked = lock.tryLock(5000);
    if (!locked) return reply_({ ok: false, error: 'Receiver busy; retry with the same request ID' });
    const date = data.receivedAt ? new Date(data.receivedAt) : new Date();
    const timestamp = Utilities.formatDate(isNaN(date.getTime()) ? new Date() : date, 'Asia/Shanghai', 'yyyy-MM-dd HH:mm:ss');
    if (data.eventType !== 'form_submit_success') {
      const fresh = appendEvent_(data, timestamp);
      if (fresh) appendLegacy_(data, timestamp);
      return reply_({ ok: true, duplicate: !fresh });
    }
    // Explicit tests never enter the sales register or notify sales.
    if (data.environment && data.environment !== 'production') {
      appendEvent_(data, timestamp);
      return reply_({ ok: true, test: true, notificationSent: false });
    }
    if (!data.inquiryId || !/^[a-zA-Z0-9_-]{16,100}$/.test(String(data.inquiryId)) || !data.name || (!data.email && !data.phone)) return reply_({ ok: false, error: 'Missing verified inquiry fields' });
    const sheet = sheet_('Form Submissions', INQUIRY_HEADERS);
    const prior = findId_(sheet, 19, String(data.inquiryId));
    if (prior) {
      const saved = sheet.getRange(prior.getRow(), 19, 1, 9).getValues()[0];
      if (String(saved[1]) !== String(data.fingerprint || '')) return reply_({ ok: false, error: 'Request ID belongs to different details' });
      return reply_({ ok: true, duplicate: true, recorded: true, notificationSent: saved[8] === 'sent' });
    }
    const values = [timestamp, data.name, data.email, data.phone, data.company, data.buyerType, data.country, data.product, data.quantity, data.destination, data.timeline, data.requirements, data.sourceUrl, data.countryCode || data.country, data.initialLandingPage, data.utmSource, data.utmMedium, data.utmCampaign, data.inquiryId, data.fingerprint, data.sessionId, data.environment || 'production', data.utmTerm, data.utmContent, data.gclid, data.msclkid, 'pending'];
    sheet.appendRow(values.map(safeCell_));
    const row = sheet.getLastRow();
    // Save before attempting notification. A crash/timeout cannot trigger a second email on replay.
    SpreadsheetApp.flush();
    let notificationSent = false;
    try { notify_(data); notificationSent = true; } catch (error) { console.error('Inquiry saved; notification failed: ' + error); }
    sheet.getRange(row, 27).setValue(notificationSent ? 'sent' : 'failed');
    appendEvent_(data, timestamp);
    appendLegacy_(data, timestamp);
    return reply_({ ok: true, recorded: true, notificationSent: notificationSent });
  } catch (error) {
    console.error(error);
    return reply_({ ok: false, error: 'Unable to confirm event recording' });
  } finally { if (locked) lock.releaseLock(); }
}

function notify_(data) {
  if (!NOTIFICATION_EMAILS.length) return;
  const subject = `YIC inquiry: ${data.product || 'Commercial inflatables'}`;
  const body = [
    `Name: ${data.name || ''}`, `Email: ${data.email || ''}`, `Phone / WhatsApp: ${data.phone || ''}`,
    `Company: ${data.company || ''}`, `Buyer type: ${data.buyerType || ''}`, `Country: ${data.country || ''}`,
    `Product: ${data.product || ''}`, `Quantity: ${data.quantity || ''}`, `Destination: ${data.destination || ''}`,
    `Timeline: ${data.timeline || ''}`, `Source page: ${data.sourceUrl || ''}`,
    `Visitor country: ${data.countryCode || data.country || ''}`, '', 'Requirements:', data.requirements || ''
  ].join('\n');
  const options = {};
  const buyerEmail = String(data.email || '');
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) options.replyTo = buyerEmail;
  let delivered = 0;
  for (const recipient of NOTIFICATION_EMAILS) {
    try { MailApp.sendEmail(recipient, subject, body, options); delivered += 1; }
    catch (error) { console.error(`Email notification failed for ${recipient}: ${error}`); }
  }
  if (!delivered) throw new Error('No notification email could be delivered.');
}
function reply_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
