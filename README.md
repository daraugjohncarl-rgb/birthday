# Birthday Gift Web Template

A film-inspired, interactive birthday gift webpage with zero build tools required. Works right in the browser on desktop and mobile.

## Quick Start

1. Open `index.html` in any modern browser to preview the gift.
2. Replace `assets/photo.jpg` (or add more photos like `assets/photo-2.jpg`) inside the `assets/` folder.
3. Customize the text in either of two ways:
   - **Visual editor (easiest):** Click **Customize** in the bottom-right corner of the page, edit the fields, preview live, and click **Download config.js**. Replace the existing `config.js` file with the downloaded one.
   - **Direct edit:** Open [config.js](config.js) in any text editor and update the values.
4. Set `SHOW_CUSTOMIZER: false` in `config.js` before sending the finished gift so the recipient sees only the keepsake.

## Optional Extras

- **Custom Photos:** Put images inside `assets/` and update the `GALLERY` array in `config.js`. Clicking any photo opens a full-screen lightbox viewer.
- **Custom Song:** Place an MP3 at `assets/song.mp3` and set `MUSIC_SRC: "assets/song.mp3"` in `config.js`. Without an MP3, the floating sound button plays a gentle built-in music-box version of *Happy Birthday*.
- **Hosting & Sharing:** Upload the entire folder to GitHub Pages, Netlify Drop, or Vercel to get a shareable link you can text or attach to a QR code inside a physical card.

## Included Files

- `index.html` — Page structure and accessible semantic sections
- `styles.css` — Film-grain, cool slate & warm archival ivory editorial styling
- `config.js` — All names, dates, letter text, notes, gallery photos, and gift voucher details
- `script.js` — Envelope reveal, countdown/date banner, flip notes, lightbox, interactive candle, scratch-off foil card, music box, stardust particles, and live customizer
- `assets/photo.jpg` — Hero portrait image
