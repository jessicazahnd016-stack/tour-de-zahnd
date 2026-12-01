# Tour de Zahnd

The companion app for the *completely unofficial Tour de Zahnd* cycling challenge cards.
Shuffle. Draw. Ride. Then collect the picture proof.

- Plain HTML/CSS/JS, no build step. Installable on iPhone via Safari → Share → **Add to Home Screen**.
- Works offline (service worker). Photos and progress are stored on the phone (IndexedDB); the **Backup** tab saves everything to a file.
- Personalise the Christmas message in `config.js`.
- After changing any file, bump `VERSION` in `sw.js` so installed copies update.

Run locally: `python3 -m http.server` and open http://localhost:8000.
