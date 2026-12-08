// Bind this script to a Google Spreadsheet containing a tab named "PublicListings".
// IMPORTANT: Only put fields approved for public release on this tab.
// Apps Script ContentService redirects and browser CORS can prevent direct fetch()
// from GitHub Pages. See README for a reliable alternative.
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('PublicListings');
  const values = sheet.getDataRange().getDisplayValues();
  const headers = values.shift();
  const data = values.map(row => Object.fromEntries(headers.map((h,i)=>[h,row[i]])))
    .filter(p=>p.Status==='Active');
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
