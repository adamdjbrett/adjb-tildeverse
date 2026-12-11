# adjb omg.lol theme

One look for the `adjb` pages. The style and nav live in `../src/public/omg.css` and
`../src/public/omg.js`, served with the icons at https://term.adjb.lol/public/. `npm run build`
(and `npm start`) runs `../scripts/build-omglol.mjs`, which minifies both to `omg.min.css` and
`omg.min.js` next to them and writes paste-ready copies of these files to `dist/` with the CSS and
JS inlined, so no page waits on a render-blocking request. It also embeds PT Mono's Latin file
(`pt-mono-latin.woff2`, from Google Fonts) so text paints once, in its final font. term.adjb.lol
inlines the same minified files.

After changing omg.css or omg.js: build, push to `main` (XMIT deploys term.adjb.lol), then
re-paste the `dist/` files. The sources link `https://term.adjb.lol/public/omg.css` and `omg.js`;
the build swaps those two tags for the inlined files, so keep them as they are.

| File (paste from `dist/` where listed) | Where it goes |
|---|---|
| `dist/profile.html` | home.omg.lol/address/adjb/web > Editor, replacing the Markdown profile. Plain HTML, so omg.lol's theme CSS and icon fonts never load. Source: `profile.html`; edit links there |
| `dist/head.html` | profile "Additional `<head>` Content" (/now inherits it) |
| `profile.md` | fallback only: the old Markdown profile (theme `terminal-land`), if the HTML one is ever dropped |
| `now.md` | Now page editor. Title "Now · Adam DJ Brett", description "What Adam DJ Brett is reading, watching, and making now." |
| `status-bio.md` | statuslog > bio |
| `dist/status.css` | statuslog > CSS |
| `dist/head.html` + `head-status.html` | statuslog > head |
| `notes.md` | wordwrap.lol/_/settings (field by field; Head / Scripts gets `dist/head.html`, then `head-notes.html`) |
| `dist/weblog-post.html` | weblog > Main Template (also renders posts and the landing page) |
| `dist/weblog-page.html` | weblog > Page Template (keep the `Type: Template` front matter or it saves as a post) |
| `weblog-about.md` | weblog > About page |
| `dist/pics-template.html` | home.omg.lol/address/adjb/pics/template (enabled) |

- Weblog: keep whatever front matter block is already at the top of each template or page, and set
  the weblog title to "Adam DJ Brett’s Weblog".
- Keep the `latest_firehose` comment markers in `now.md`; the daily workflow writes between them.
- Keep the `proven` codes (head and status bio) or the proofs on proven.lol stop verifying.
- Keep the `<script src="https://status.lol/adjb.js?">` line in `now.md`: omg.js catches what it
  writes and loads the status picture from cdn.some.pics as a WebP the width of the column
  (about 45 KB instead of 180 KB for a 1080px JPEG).
- The daily `latest_firehose` update runs in adamdjbrett-v3 (`npm run update:now`) through the
  omg.lol API; it does not read this folder.
- paste.lol, url.lol and proven.lol cannot be styled.
