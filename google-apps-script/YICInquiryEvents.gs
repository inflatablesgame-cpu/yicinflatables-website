/**
 * Production-compatible receiver, deployed as version 15 on 2026-12-12.
 * Keeps the existing 工作表2 event table and saves full verified inquiries separately.
 */
const NOTIFICATION_EMAILS = ['inflatablesgame@gmail.com', 'lanna@yicinflatables.com'];
const TARGET_SHEET_NAME = '工作表2';
const HEADERS = ['统计时间', '事件类型', '访问页面', '来源页面/按钮', '访客IP国家'];

function doGet() {
  return reply_({ ok: true, service: 'YIC inquiry event receiver' });
}

function doPost(e) {
  try {
    if (!e || !e.postData) return reply_({ ok: false, error: 'No post data' });
    const data = JSON.parse(e.postData.contents || '{}');
    const rawDate = data.receivedAt ? new Date(data.receivedAt) : new Date();
    const formattedTime = Utilities.formatDate(rawDate, 'Asia/Shanghai', 'yyyy-MM-dd HH:mm:ss');
    let eventTypeLabel = '';
    let linkOrSource = data.sourceUrl || data.referrer || '';
    let shouldNotify = false;
    const countryCode = data.countryCode || data.country || '';
    if (data.eventType === 'page_view') {
      eventTypeLabel = 'page_view';
      linkOrSource = data.referrer || '';
    } else if (data.eventType === 'whatsapp_click') {
      eventTypeLabel = 'whatsapp_click';
      linkOrSource = data.linkLabel ? `${data.linkLabel} | ${data.sourceUrl || ''}` : (data.sourceUrl || '');
    } else if (['quote_click', 'email_click', 'form_start', 'form_blocked', 'form_submit_attempt', 'form_submit_error'].includes(data.eventType)) {
      eventTypeLabel = data.eventType;
      linkOrSource = [data.linkLabel, data.sourceUrl || data.referrer, data.statusCode, data.reason].filter(Boolean).join(' | ');
    } else if (data.eventType === 'form_submit_success') {
      eventTypeLabel = 'form_submit_success';
      shouldNotify = true;
    } else {
      return reply_({ ok: false, error: 'Unsupported event type' });
    }
    append_([formattedTime, eventTypeLabel, data.pageUrl || '', linkOrSource, countryCode]);
    let notificationSent = true;
    if (shouldNotify) saveInquiry_(data, formattedTime);
    if (shouldNotify) {
      try { notify_(data); }
      catch (emailError) {
        notificationSent = false;
        console.error(`Inquiry saved in ${TARGET_SHEET_NAME}, but notification email failed: ${emailError}`);
      }
    }
    return reply_({ ok: true, notificationSent: notificationSent });
  } catch (error) {
    console.error(error);
    return reply_({ ok: false, error: 'Unable to record event' });
  }
}

function saveInquiry_(data, timestamp) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName('Form Submissions');
  const headers = ['Timestamp', 'Name', 'Email', 'Phone / WhatsApp', 'Company', 'Buyer Type', 'Country', 'Product', 'Quantity', 'Destination', 'Timeline', 'Requirements', 'Source Page URL', 'Visitor Country', 'Initial Landing Page', 'UTM Source', 'UTM Medium', 'UTM Campaign'];
  if (!sheet) sheet = spreadsheet.insertSheet('Form Submissions');
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  const values = [timestamp, data.name, data.email, data.phone, data.company, data.buyerType, data.country, data.product, data.quantity, data.destination, data.timeline, data.requirements, data.sourceUrl, data.countryCode || data.country, data.initialLandingPage, data.utmSource, data.utmMedium, data.utmCampaign];
  sheet.appendRow(values.map(value => {
    const text = value == null ? '' : String(value);
    return /^[=+@-]/.test(text) ? "'" + text : text;
  }));
}
function append_(row) {
  const sheet = getOrCreateTargetSheet_();
  sheet.appendRow(row.map(value => value == null ? '' : value));
}
function getOrCreateTargetSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(TARGET_SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(TARGET_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#0b2946').setFontColor('#ffffff');
    sheet.autoResizeColumns(1, HEADERS.length);
  }
  return sheet;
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
function testTracking() {
  append_([Utilities.formatDate(new Date(), 'Asia/Shanghai', 'yyyy-MM-dd HH:mm:ss'), 'whatsapp_click', 'https://yicinflatables.com/products/', 'Chat on WhatsApp | https://yicinflatables.com/', 'CN']);
}
