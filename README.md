# Kitchen Notebook (web app / PWA)

Same app as before, now a website that can be installed on a phone's home screen.
No build step, no dependencies, no accounts, no network calls. Works offline once opened.

## Files
- `index.html`, `styles.css`, `app.js` – the app
- `manifest.webmanifest` + `icons/` – makes it installable
- `sw.js` – service worker (offline support)

## Try it on your computer
    python3 -m http.server 8080      # or: npx serve
Open http://localhost:8080

## Put it online (needed for installing on a phone)
Installing requires **HTTPS**, so host the folder on any free static host:
- **Netlify**: drag this folder onto https://app.netlify.com/drop
- **GitHub Pages**: push the folder to a repo, Settings > Pages > deploy from branch
- **Firebase Hosting**: `firebase init hosting` (public directory = this folder, single-page app = No), then `firebase deploy`
- **Cloudflare Pages / Vercel**: upload the folder, no build command

## Install on the phone
- **Android (Chrome)**: open the site > Collection tab > **Install app** (or menu > Install app)
- **iPhone/iPad (Safari)**: Share button > **Add to Home Screen**

## Your data
- Stored in the browser on that device (localStorage). Nothing is uploaded.
- The browser app and the installed app can have separate storage on some phones, so pick one and stick to it.
- Use **Collection > Backup > Export / Import** to back up or move to a new phone.
- Clearing browser/site data deletes recipes. Export first.

## Updating the app later
Edit the files and re-upload. Users get the new version the next time they open the app
(it refreshes in the background, so it may take one extra launch to appear).
If you add new files, also add them to the `SHELL` list in `sw.js`.

## Changes from the Expo version
- Typing `egg, tomato, rice` now adds three items (before it became one).
- Phone/browser Back button closes a recipe instead of leaving the app.
- Added backup export/import and install button.
