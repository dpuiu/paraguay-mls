/** Publish ONLY approved and active listings. Deploy as Web App: execute as Me, access Anyone.
 *  JSONP is used because Apps Script ContentService redirects can complicate browser CORS.
 *  Treat this endpoint as PUBLIC; do not add private fields to PUBLIC_FIELDS.
 */
const SHEET_NAME = 'Properties';
const PUBLIC_FIELDS = ['ID','City','Type','Price','Latitude','Longitude','Bedrooms','Area','Status','Image','WhatsApp','Description'];
function doGet(e) {
  const callback = String((e && e.parameter && e.parameter.callback) || '');
  if (!/^mlsCallback_[0-9]+_[0-9]+$/.test(callback)) {
    return ContentService.createTextOutput('Invalid callback').setMimeType(ContentService.MimeType.TEXT);
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Missing sheet: ' + SHEET_NAME);
  const values = sheet.getDataRange().getDisplayValues();
  const headers = values.shift() || [];
  const items = values.map(row => {
    const record = {};
    PUBLIC_FIELDS.forEach(field => {
      const index = headers.indexOf(field);
      record[field] = index < 0 ? '' : row[index];
    });
    return record;
  }).filter(p => p.Status === 'Active');
  return ContentService.createTextOutput(callback + '(' + JSON.stringify(items) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}
