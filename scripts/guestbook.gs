// Paste this entire file into Extensions > Apps Script in a NEW private spreadsheet.
// Run setupGuestbook once manually before deploying as a web app.
const TAB = 'Wishes';
const HEADERS = ['ID', 'Tên', 'Lời chúc', 'Thời gian (ISO)'];
const LIMIT = 2000;

function setupGuestbook() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Open the spreadsheet and run this bound script.');
  const props = PropertiesService.getScriptProperties();
  let sheet = book.getSheetByName(TAB);
  if (!sheet) sheet = book.insertSheet(TAB);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 4).setValues([HEADERS]);
  } else if (sheet.getRange(1, 1, 1, 4).getDisplayValues()[0].join('|') !== HEADERS.join('|')) {
    throw new Error('Existing Wishes tab has unexpected headers; no data changed.');
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, 4).setBackground('#51483f').setFontColor('#ffffff').setFontWeight('bold');
  sheet.setColumnWidth(1, 270);
  sheet.setColumnWidth(2, 190);
  sheet.setColumnWidth(3, 480);
  sheet.setColumnWidth(4, 230);
  sheet.getRange('B:D').setNumberFormat('@');
  sheet.getRange('C:C').setWrap(true);
  props.setProperty('SPREADSHEET_ID', book.getId());
  if (!props.getProperty('WEDDING_SECRET')) {
    props.setProperty('WEDDING_SECRET', Utilities.getUuid() + Utilities.getUuid());
  }
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 10000) return json_({ ok: false });
    const body = JSON.parse(raw);
    const secret = props.getProperty('WEDDING_SECRET');
    if (!secret || body.secret !== secret) return json_({ ok: false });
    if (body.action !== 'list' && body.action !== 'append') return json_({ ok: false });
    const sheet = SpreadsheetApp.openById(props.getProperty('SPREADSHEET_ID')).getSheetByName(TAB);
    if (!sheet) return json_({ ok: false });
    if (body.action === 'list') {
      const last = sheet.getLastRow();
      const rows = last < 2 ? [] : sheet.getRange(2, 1, Math.min(last - 1, LIMIT), 4).getValues();
      const wishes = rows.map(function(row) {
        const date = row[3] instanceof Date ? row[3] : new Date(String(row[3]));
        if (!row[0] || !row[1] || !row[2] || isNaN(date.getTime())) return null;
        return { id: String(row[0]), name: String(row[1]), message: String(row[2]), createdAt: date.toISOString() };
      }).filter(Boolean).sort(function(a,b) { return b.createdAt.localeCompare(a.createdAt); });
      return json_({ ok: true, wishes: wishes });
    }

    const w = body.wish;
    if (!w || typeof w.name !== 'string' || typeof w.message !== 'string' ||
        typeof w.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(w.id) ||
        typeof w.createdAt !== 'string' || isNaN(new Date(w.createdAt).getTime())) return json_({ ok: false });
    const name = w.name.trim();
    const message = w.message.trim();
    if (!name || name.length > 80 || !message || message.length > 500) return json_({ ok: false });

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return json_({ ok: true, status: 'busy' });
    try {
      const last = sheet.getLastRow();
      if (last - 1 >= LIMIT) return json_({ ok: true, status: 'full' });
      const minute = String(Math.floor(Date.now() / 60000));
      const oldRate = (props.getProperty('WEDDING_RATE') || '').split(':');
      const count = oldRate[0] === minute ? Number(oldRate[1]) || 0 : 0;
      if (count >= 40) return json_({ ok: true, status: 'busy' });
      // Leading apostrophes force literal text, including formula-like guest input.
      const row = last + 1;
      if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
      const range = sheet.getRange(row, 1, 1, 4);
      range.setNumberFormat('@');
      range.setValues([[w.id, "'" + name, "'" + message, new Date(w.createdAt).toISOString()]]);
      SpreadsheetApp.flush();
      props.setProperty('WEDDING_RATE', minute + ':' + (count + 1));
      return json_({ ok: true, status: 'saved' });
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    // Do not log request data or the shared secret.
    return json_({ ok: false });
  }
}
