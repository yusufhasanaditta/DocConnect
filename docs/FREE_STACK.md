# Free stack

Every outside service or data set the app uses or is ready to use. Nothing here needs a card, a trial or a paid plan. "At the limit" says what the person using the app sees.

| Name | Used for | Free limit | Licence | At the limit |
|---|---|---|---|---|
| React, Vite, React Router, lucide | App | None | MIT / ISC | Not applicable |
| Node `node:sqlite` | Server storage, medicine search | Disk size | Public domain (SQLite) | Not applicable |
| Leaflet | Maps | None | BSD-2 | Not applicable |
| OpenStreetMap tiles | Map background | Fair use, no fixed number; heavy use must move to another tile host | ODbL data, credit required | Grey tiles, pins still work |
| OpenStreetMap places | Hospital and pharmacy directory | Stored in the repo | ODbL, credit required | Not applicable |
| geoBoundaries | District outlines | Stored in the repo | CC BY 3.0 IGO, credit required | Not applicable |
| tesseract.js (Bangla and English) | Reading photographed papers, on the device | None | Apache-2.0 | Manual typing |
| Web Speech `speechSynthesis` | Queue voice, on the device | None | Browser feature | Screen only, no voice |
| `BarcodeDetector` | Barcode and QR scan, on the device | None | Browser feature | Type the code |
| pdfjs-dist 6.5.438 | Showing PDF reports, on the device | None | Apache-2.0 | Download the file |
| @zxing/browser 0.2.1, @zxing/library 0.23.0 | Barcode scan where `BarcodeDetector` is missing | None | MIT, Apache-2.0 | Type the code |
| Sample X-ray and ultrasound (Mikael Häggström), sample CT (Department of Radiology, Uppsala University Hospital) | Labelled sample reports, from Wikimedia Commons | Stored in the repo | CC0 | Not applicable |
| Sample ECG | Labelled sample report | None | Own drawing | Not applicable |
| qrcode-generator | QR codes | None | MIT | Not applicable |
| Charts | Hand-written SVG in the app | None | Own code | Not applicable |
| MedEx mirror, see below | Bangladesh brands, prices, uses (about 2022) | Stored in the repo as a small list | Kaggle page says CC0; the mirror says unknown | Not applicable |
| DGDA snapshot, see below | Bangladesh brands and prices (December 2025) | Stored in the repo as a small list | CC0-1.0 | Not applicable |
| openFDA drug labels | US reference text, server only | 240 calls a minute and 1,000 a day per address, no key | Public domain (CC0) | Kept copy with its date, or "not available now" |
| RxNorm (RxNav) | Generic name synonyms, server only | NLM asks for at most 20 calls a second per address | Public | Kept copy with its date, or "not available now" |
| Turso (libSQL) | Live database on Vercel, not connected yet | Free plan in December 2026: 5 GB, 500 million rows read and 10 million written a month. Supabase is buying Turso; both say nothing changes for current users. One review says its terms limit use to non-commercial work: read them before earning money with the site | MIT (libSQL) | Saving stops and the app says the server did not answer; nothing is charged |
| Vercel Hobby | Hosting | Free plan, no card, personal and non-commercial use only | Service | The site stops until the next month; a business needs the paid plan or another host |
| GOV.UK list of medical facilities, official pages of BMU, NITOR and DMCH | 11 places, and names and posts of doctors | Stored in the repo | OGL v3 for GOV.UK; public facts with a link for the others | Not applicable |
| textbee.dev | SMS through your own Android phone and SIM | 1 device, 50 messages a day, 300 a month; your operator may still charge for each SMS | Open source, can be self-hosted | Message stays queued, then can be opened in the phone's own SMS app |

## Data sources

- MedEx mirror: Hugging Face `jason1966/ahmedshahriarsakib_assorted-medicine-dataset-of-bangladesh`, original on Kaggle by ahmedshahriarsakib. **Confirm the rights before commercial use.** Only names, strengths, makers, prices, class and short uses are taken. The long texts are left out.
- DGDA snapshot: Hugging Face `medrxbangladesh/bangladesh-dgda-medicines-enriched`, built on BDMedData (Kaggle, shakibabsar42).
- Oushodh and a direct MedEx agreement are possible later paid sources. Neither is used, and no free Oushodh key is used.

## Not free, so not connected

| Need | What the app does instead |
|---|---|
| Card, bKash or Nagad gateway | Cash, or a transaction ID typed by hand and checked by staff |
| Bangladesh bulk SMS | Adapter is ready and switched off until a contract exists |
| Push alerts while the app is closed | Alerts ring only while the app is open. Web Push can be added free later |
| Email codes | Codes by SMS, or a new password from reception |
| Automatic phone calls | A button that opens the phone's own dialler |
