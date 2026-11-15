# Wedding site

A static site with no build step, hosted on GitHub Pages. It's built from two hand-drawn sketches (`landing.jpg`, `content.jpg`):

- **Landing:** a sealed envelope. Tapping the wax seal opens it, the invitation card slides out, and the page scrolls down to the content.
- **Content:** a countdown, a greeting, the week of 12–17 April 2027, a winding line through the day's programme, and the details.
- Danish by default, with an English toggle. Five colour schemes.

## Choosing a colour scheme
Open the site with `?palettes` (or `?farver`) at the end of the URL, e.g. `http://localhost:8000/?palettes`.
A swatch bar appears at the bottom; tap through Sage, Dusty rose, Dusty blue, Terracotta and Champagne.

Once you've chosen, set it in `index.html`:

```html
<html lang="da" data-palette="sage">   <!-- sage | rose | blue | terracotta | champagne -->
```

Colours are defined in `css/palettes.css` if you want to tweak one.

## Filling in the placeholders
Anything in `[brackets]` is a placeholder.

| What | Where |
|---|---|
| Names, all text (Danish and English) | `js/i18n.js` (`SHARED.names` plus each language) |
| Fallback text shown before JS loads, page `<title>`, meta description | `index.html` |
| Photo on the invitation card | put `assets/photo.jpg` in place and swap the heart in `.card__photo` for the commented `<img>` in `index.html` |
| Map links and RSVP link | `REPLACE_ME` in `index.html` |
| Programme times | `ev…Time` / `ev…Title` in `js/i18n.js`, plus `datetime` attributes in `index.html` |
| Ceremony time for the countdown | `WEDDING` in `js/countdown.js` |

The last programme item ("Natmad" / "Ved midnat") was hard to read on the sketch, so check it.

## Preview locally
Double-click `index.html`, or serve the folder:

    python -m http.server 8000      # then open http://localhost:8000

The scripts are deliberately plain `<script defer>` files that register on `window.Wedding`,
not ES modules: browsers block modules on `file://`, which would make the seal do nothing.
Keep `js/main.js` last in the script list in `index.html`.

## Tests
Uses Node's built-in test runner (Node 20+), with no dependencies:

    npm test

## Deploy (GitHub Pages)
1. Push this folder as the root of a GitHub repo.
2. Repo **Settings → Pages → Deploy from a branch → `main` / root**.
3. Custom domain: enter it under Settings → Pages (GitHub creates the `CNAME` file), then tick **Enforce HTTPS**.
4. DNS at your registrar:
   - Subdomain (`wedding.example.com`): a CNAME record pointing to `<github-username>.github.io`
   - Apex (`example.com`): A records for 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153

The page has `<meta name="robots" content="noindex">`, so search engines won't list it. Remove that line if you want it to be findable.

## QR code
Once the site is live on HTTPS, generate a QR code for the final URL (e.g. `npx qrcode -o qr.svg https://yourdomain.com`).
Use SVG or a high-resolution PNG for print, leave a quiet margin around it, and scan-test the printed proof before ordering.
