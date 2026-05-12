# HOGC FM Cabinet Log Form

A QR-code-ready web form for logging items taken from the FM cabinet. Built for Railway deployment.

---

## Deployment (Railway)

1. Push this project to a GitHub repo
2. In Railway: **New Project → Deploy from GitHub** → select your repo
3. Set environment variables in Railway dashboard:
   - `ADMIN_PASSWORD` — your chosen admin password (default: `hogcfm2024`)
   - `PORT` is set automatically by Railway
4. Once deployed, your form is live at your Railway URL

---

## Google Apps Script Setup

### Step 1 — Create your Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a new sheet
2. Name the columns in Row 1:
   ```
   Timestamp | Name | CG | Date | Item | Purpose
   ```

### Step 2 — Create the Apps Script

1. In your Google Sheet: **Extensions → Apps Script**
2. Delete the default code and paste this:

```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.name || '',
      data.cg || '',
      data.date || '',
      data.item || '',
      data.purpose || ''
    ]);
    
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch(err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput('HOGC FM Form endpoint is active.')
    .setMimeType(ContentService.MimeType.TEXT);
}
```

### Step 3 — Deploy as Web App

1. Click **Deploy → New deployment**
2. Type: **Web app**
3. Description: `HOGC FM Form`
4. Execute as: **Me**
5. Who has access: **Anyone** (required for the form to post to it)
6. Click **Deploy** → copy the **Web App URL**

### Step 4 — Add the URL to your Admin Panel

1. Go to `your-railway-url.railway.app/admin`
2. Log in with your admin password
3. Paste the Web App URL into the **Google Apps Script Web App URL** field
4. Save

---

## Admin Panel

Visit `/admin` on your deployed URL to:
- Change the form title and instructions
- Manage CG options in the dropdown
- Add/remove Google Doc reference links (shown above the form)
- Update the Google Script URL

Default admin password: `hogcfm2024`
**Change this via the `ADMIN_PASSWORD` environment variable in Railway.**

---

## Generating a QR Code

Once deployed, use any QR code generator (e.g. [qr-code-generator.com](https://www.qr-code-generator.com)) with your Railway URL to create a printable QR code for the cabinet.
