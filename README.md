# Paraguay MLS — Quarto starter (English)

A static, English-language Quarto real estate portal with Leaflet map, city/type/price filters, WhatsApp links, and automatic filtering of sold properties. All included properties are fictional demonstrations.

## Run locally

Install Quarto, then run:

```bash
quarto preview
```

Or publish to GitHub Pages using your preferred Quarto deployment workflow (`quarto publish gh-pages`).

## Recommended no-server Google workflow

1. Create a Google Form to collect: city, type, price USD, bedrooms, area m², latitude, longitude, description, photos, WhatsApp, and agent contact details. File uploads require Google login. Avoid publishing personal details without permission.
2. Link form responses to a **private** Google Sheet. Add an approval/status workflow. Use `Active`, `Pending`, `Sold`, `Rented`, or `Withdrawn`.
3. Maintain a **separate public-only sheet/tab** with exactly these columns: `ID,City,Type,PriceUSD,Bedrooms,AreaM2,Latitude,Longitude,Description,WhatsApp,PhotoURL,Status`. Do not expose the private form response sheet.
4. Publish a public-only CSV feed or JSON endpoint containing **only Active** rows. Make sure sold properties are removed from the feed itself, not merely hidden by the browser.
5. Connect the feed to `assets/app.js`. It currently fetches `data/properties.json` (sample data) and refreshes every 60 seconds.

### Important integration caveat

Google Apps Script ContentService web apps redirect output to `script.googleusercontent.com` and direct cross-origin `fetch()` from a GitHub Pages site may be blocked by CORS. `scripts/Code.gs` is a starter endpoint, **not a guaranteed working browser API**. For a reliable automated production connection, use a publicly accessible read-only JSON endpoint with correct CORS headers (e.g. Cloudflare Worker as a small proxy), or publish a curated Google Sheet and use a supported JSON/CSV access method. Public Sheets publishing may cache changes. Never publish your original Form responses or sensitive fields.

For a robust simple deployment, a scheduled GitHub Actions workflow can instead fetch an authenticated export of the approved-only feed, write `data/properties.json`, and deploy Quarto automatically. This avoids browser CORS and provides predictable updates, but changes appear after the workflow runs rather than instantly. Remove sold entries from the generated JSON.

### Google sign-in

Google Forms file uploads require sign-in, but this is not a full MLS agent authorization system. Approve agents separately before accepting or publishing their listings. A status-update form alone cannot securely prove listing ownership.

### Photos

Google Drive sharing URLs are not guaranteed to work as direct `<img>` sources. Use public direct image URLs from a suitable hosting service or add a photo publishing step.

### Hosting and map tiles

Quarto can deploy to GitHub Pages. Leaflet is free; the public OpenStreetMap tile server has a usage policy and is not guaranteed for high-volume commercial use.

## Quick customization

- Change site name/navigation in `_quarto.yml`.
- Replace the Google Form link in `submit.qmd`.
- Replace sample data with a public active-only feed.
- Adjust colors/layout in `styles.css`.
- Set `window.MLS_API_URL` in `assets/config.js` **only after testing that your endpoint supports browser CORS**.
