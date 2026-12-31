/**
 * codyalt.com/ai/apply backend (Google Apps Script, bound to the "codyalt.com applications" Sheet).
 * Each application adds one row to the Sheet and emails the account that deployed this script.
 *
 * Setup (about 5 minutes):
 * 1. Open the Sheet > Extensions > Apps Script. Delete what's there, paste this whole file.
 *    Put the address that should get each application in NOTIFY_TO below, then Save.
 * 2. Run "testSetup" once (Run button) and allow the permissions it asks for. You'll get a test email.
 * 3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
 * 4. Copy the Web app URL (ends in /exec) and put it in sheetEndpoint at the top of assets/apply.js.
 * After any edit to this script: Deploy > Manage deployments > edit > Version: New version > Deploy (same URL).
 */
// Who gets an email for every application (blank = the Google account that deploys this script)
var NOTIFY_TO = '';

var HEADERS = ['received_at','routing','first_name','last_name','email','phone','company','website','role',
  'revenue','team_size','industry','industry_other','time_lost','time_lost_other','ninety_day_goal','tools',
  'timeline','budget','heard','heard_other','src','utm_source','utm_medium','utm_campaign','utm_content',
  'utm_term','landing_page','referrer','submitted_at'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (p.fax) return out_('ok');                                  // honeypot: bot
    if (!p.email || !p.first_name || String(p.email).length > 200) return out_('bad');
    var sh = sheet_();
    sh.appendRow(HEADERS.map(function (h) { return h === 'received_at' ? new Date() : clean_(p[h]); }));
    email_(p);
    return out_('ok');
  } catch (err) {
    console.error(err);
    return out_('error');
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out_('codyalt apply endpoint is running'); }

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Applications') || ss.getSheets()[0];
  if (sh.getName() !== 'Applications') sh.setName('Applications');
  var first = sh.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  if (first.join('') === '' || first[0] !== HEADERS[0]) {
    if (first.join('') !== '') sh.insertRowBefore(1);
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

// Text only; stops "=..." answers from running as spreadsheet formulas
function clean_(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'boolean') return v ? 'yes' : 'no';
  v = String(v).slice(0, 3000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function email_(p) {
  var q = /^Qualified/.test(p.routing || '');
  var name = ((p.first_name || '') + ' ' + (p.last_name || '')).trim();
  var subject = (q ? 'Qualified' : 'Review') + ' application: ' + name + ', ' + (p.company || '') + ' (' + (p.revenue || '') + ')';
  var rows = HEADERS.filter(function (h) { return h !== 'received_at' && p[h]; }).map(function (h) {
    return '<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">' + h.replace(/_/g, ' ') +
      '</td><td style="padding:6px 0">' + esc_(p[h]).replace(/\n/g, '<br>') + '</td></tr>';
  }).join('');
  var html = '<div style="font-family:Arial,sans-serif;font-size:14px">' +
    '<p style="font-size:16px"><b>' + (q ? 'Qualified: the calendar was shown.' : 'Needs your review: no calendar was shown. Reply within 2 business days.') + '</b></p>' +
    '<table style="border-collapse:collapse">' + rows + '</table></div>';
  MailApp.sendEmail({ to: NOTIFY_TO || Session.getEffectiveUser().getEmail(), replyTo: p.email, name: 'codyalt.com', subject: subject, htmlBody: html });
}

function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function out_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }

// Run once from the editor to grant permissions; adds a TEST row and sends a test email.
function testSetup() {
  doPost({ postData: { contents: JSON.stringify({
    routing: 'Qualified: calendar shown', first_name: 'TEST', last_name: 'Setup', email: Session.getEffectiveUser().getEmail(),
    company: 'Setup check', revenue: '$1–5M', submitted_at: new Date().toISOString() }) } });
}
