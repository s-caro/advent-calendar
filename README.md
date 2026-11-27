# Calendario dell'Avvento 🎄 (Ludovica & Rebecca)

A mobile-first online advent calendar, built for **Safari on iPhone**. Every day from 1 to 24 December a door opens. Behind each door there is a **minigame** themed on Christmas, *Harry Potter* and *How I Met Your Mother* (seasons 1-6 only, no spoilers). Solving it reveals the **secret word**, and the word is what Ludovica or Rebecca tell Susanna to get the day's gift.

> ⚠️ SPOILER: `content/days.js` and `SPOILER-tabella.*` contain the answers and the secret words. The repository is public by choice; the passwords are NOT in it (they live only in Cloudflare's secrets). The offline preview (`preview/`) is git-ignored because it embeds passwords.

---

## Contents
1. [How it works](#how-it-works)
2. [Try it before deploying](#try-it-before-deploying)
3. [Deploy step by step (free)](#deploy-step-by-step-free)
4. [Passwords and settings](#passwords-and-settings)
5. [Edit the riddles, games and words](#edit-the-riddles-games-and-words)
6. [Test mode and reset](#test-mode-and-reset)
7. [Add to the iPhone home screen](#add-to-the-iphone-home-screen)
8. [Back up the data](#back-up-the-data)
9. [Anti-cheat: what is protected (honestly)](#anti-cheat-what-is-protected-honestly)
10. [iPhone / Safari details](#iphone--safari-details)
11. [Folder structure](#folder-structure)

---

## How it works

| Part | Where | What it does |
|---|---|---|
| Front end | `public/` | Static HTML/CSS/JS (no framework, about 100 KB of code). Italian texts in `public/js/texts.js`. |
| Server | `functions/api/[[path]].js` → `src/server/` | Cloudflare Pages Functions. Login, date locking, answer checks, minigame checks, admin. |
| Content | `content/days.js` | **Server only.** All 48 days: game settings and secret words. |
| Data | Cloudflare KV | Progress for each user (`progress:ludovica`, `progress:rebecca`) and test progress (`test:*`). |

**Hosting choice.** These were the free options compared:

| Option | Free | Server checks (hides answers) | Simplicity |
|---|---|---|---|
| **Cloudflare Pages + Functions + KV** ✅ | yes, generous | yes | one account, connects to GitHub, auto-deploys |
| GitHub Pages only | yes | **no** (static only: answers would be visible in the code) | very simple, but not secure enough |
| Netlify + Functions + Blobs | yes | yes | similar, smaller free tier |
| Vercel + external DB | yes | yes | two services to connect |
| Supabase | yes | yes | needs SQL, and the free project pauses when idle |

Cloudflare Pages deploys straight from your GitHub repo: every `git push` updates the site.

## Try it before deploying

**A. Offline preview (no installs).** Run `npm run preview` and open `preview/anteprima-SPOILER.html` in Chrome or Safari on your computer. The whole site runs inside that one file (the server code too). The preview uses the passwords in your `.dev.vars` (admin: `ADMIN_PASSWORD` there): go to *Area riservata* → *Modalità test*, pick a user and a date, and play any door. Progress is saved in that browser only. Rebuild it after changing content with `npm run preview`.

**B. Local server (closest to the real site).** You need [Node.js](https://nodejs.org) 20 or newer.
```bash
cp .dev.vars.example .dev.vars     # local passwords (edit if you like)
npm run dev                        # → http://localhost:8788
```
To try it on your iPhone, connect it to the same Wi-Fi and open `http://<your-computer-IP>:8788`.

**Tests:** `npm test` (18 tests: Rome time-zone door locking and the change of day, answer normalization, answers and words never sent before solving, privacy between the two users, missed-day rule, login, cookie and rate limit, minigame tickets, admin test mode).

## Deploy step by step (free)

You need: a GitHub account (you have it) and a free Cloudflare account.

1. **GitHub:** the code is in `s-caro/advent-calendar`.
2. **Cloudflare:** sign up at <https://dash.cloudflare.com/sign-up> (the free plan is enough).
3. **Create the database (KV):** in the dashboard go to **Storage & Databases → KV → Create** and name it `advent-progress`.
4. **Create the site:** **Workers & Pages → Create → Pages → Connect to Git**. Authorize GitHub, pick the private repo, then:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: **`public`**
   - Press **Save and Deploy**.
5. **Connect the database:** open the new Pages project → **Settings → Bindings → Add → KV namespace**.
   - Variable name: **`ADVENT_KV`** (exactly like this)
   - KV namespace: `advent-progress`
6. **Set the passwords:** **Settings → Variables and Secrets → Add**, choose type **Secret** for each:

   | Name | Value |
   |---|---|
   | `PASSWORD_LUDOVICA` | Ludovica's password |
   | `PASSWORD_REBECCA` | Rebecca's password |
   | `ADMIN_PASSWORD` | a password only you know |
   | `SESSION_SECRET` | a long random string (40+ characters; for example mash the keyboard) |

   Optional plain-text variables: `ADVENT_YEAR` (default `2026`) and `ALLOW_MISSED_DAYS` (`true` by default; `false` = a missed door closes).
7. **Redeploy** so the settings apply: **Deployments → latest → ⋯ → Retry deployment**.
8. Open the site address (`https://calendario-avvento.pages.dev` or similar). Check the homepage, then log in to **Area riservata** with your admin password and try the test mode.
9. **Before 1 December:** Area riservata → *RESET TOTALE* (type `RESET`). This wipes all test and real progress.

From now on every push to GitHub redeploys automatically (about 1 minute).

## Passwords and settings

- The real passwords are **never** in the code or in this (public) repo: they live only in Cloudflare's *Variables and Secrets* (step 6). Locally they are in `.dev.vars`, which is git-ignored.
- User passwords ignore capital letters and extra spaces (`ciao`, `Ciao ` both work), because phone keyboards add capitals. The admin password is exact.
- After 8 wrong passwords from the same connection, login pauses for 15 minutes.
- The login cookie is `HttpOnly`, `Secure`, `SameSite=Lax`, signed with `SESSION_SECRET`, and lasts until 31 January. **Changing `SESSION_SECRET` logs everyone out.**
- To change a password: edit the secret in Cloudflare and redeploy.

## Edit the riddles, games and words

Everything is in **`content/days.js`**, one line or block per day. For example:
```js
g(9, 'memory', "Memory al MacLaren's", { set: 'himym', pairs: 6, timeLimit: 100 }, { set: 'himym', pairs: 4, timeLimit: 160 }, 'Gnomo Curioso'),
//  day  game      title                  normal settings                             easy settings (after 3 failed tries)        secret word
```
The server also still supports typed **riddle** days (answer checked on the server, hints after wrong answers), if you ever want one back:
```js
{
  day: 10, type: 'riddle', title: "Lo smistamento",
  question: "Mi metti in testa il primo giorno a Hogwarts…",
  answers: ['cappello parlante', 'cappello', 'sorting hat'],   // every accepted answer
  hints: ['first hint (after 1 wrong answer)', 'second hint (after 3)'],
  word: 'Zucchero Filato',                                    // the secret word
},
{
  day: 2, type: 'game', game: 'memory', title: 'Coppie di Natale',
  params: { pairs: 6, timeLimit: 90 },        // normal mode
  easy:   { pairs: 4, timeLimit: 150 },       // used after 3 failed tries
  word: 'Biscotto Ballerino',
},
```
Answer checks ignore case, accents, punctuation, extra spaces and a leading article (`il`, `la`, `l'`, …), but add the common variants and synonyms to `answers` anyway.

Minigames and their `params`:

| game | params |
|---|---|
| `memory` | `pairs`, `timeLimit`, `set` (`xmas` / `hp` / `himym` / `mixed` cards) |
| `hangman` | `words: [{ w: 'WORD', h: 'hint' }]` (CAPITALS, spaces allowed), `lives`, easy: `revealVowels` |
| `slide` | `size` (3), `shuffle` (number of random moves), `image` (`tree` / `village`), `timeLimit` |
| `catch` | `target` (gifts to catch), `duration` (s), `speed` (1 = normal) |
| `wordsearch` | `size`, `words` (CAPITALS), `timeLimit`, easy: `showFirst` |
| `anagram` | `words` (CAPITALS), easy: `revealFirst` |
| `spot` | `scene` (`casetta` / `salotto`), `lives`, `timeLimit`, easy: `bigTargets` |
| `maze` | `size`, `timeLimit` |
| `dots` | `shape` (`star` / `tree` / `heart` / `bell`), `timeLimit` |
| `quiz` | `questions: [{ q, options: [...], correct: index }]`, `need` |
| `simon` | `length` |
| `jigsaw` | `size` (3 or 4), `image`, `timeLimit` |
| `finale` | `steps: [{ game, params, easy }, …]` (several games in a row) |

Optional on any game: `minSeconds`, the minimum play time the server accepts.

After editing:
```bash
npm test          # checks 24 days each, unique words, nothing leaked to the front end
npm run table     # regenerates SPOILER-tabella.csv / .md
npm run preview   # regenerates the offline preview
sh scripts/bump-version.sh   # new version number (shown at the bottom of the homepage)
git commit -am "update riddles" && git push   # redeploys
```
The site's other texts (rules, buttons, messages) are in **`public/js/texts.js`**.
**Photos:** replace `private/photos/ludovica.jpg` / `rebecca.jpg` (square, about 360 px), then run `npm run photos`. The photos are only sent to the logged-in user, never as public files.

## Test mode and reset

In **Area riservata** (link at the bottom of the homepage, then the admin password):
- **Modalità test:** pick *Ludovica* or *Rebecca*, a **simulated date**, and options (*save test progress*, *open all doors*), then **Apri anteprima**. A striped yellow bar shows that you are in test mode. Test progress is stored **separately** from the real one.
- The tables show, for each user and day: the secret word, the answer, when it was solved, and the number of attempts. Buttons per day:
  - **Sblocca** opens a door early (for example if you give the gift early)
  - **Segna risolto** marks a day as solved
  - **Reset** makes the day playable again
- **Cancella i progressi di test** wipes the test data. **RESET TOTALE** wipes everything (type `RESET`). Do this before 1 December.
- Ludovica and Rebecca cannot use test mode: the server ignores the preview parameters for them and the admin API refuses them (covered by the tests).

## Add to the iPhone home screen

1. Open the site in **Safari**.
2. Tap **Share** (the square with the arrow) → **Add to Home Screen** (*Aggiungi alla schermata Home*) → **Add**.
3. Each of them should do this **from her own page** (after logging in, or from her login page): the icon is then her heart, purple for Ludovica and pink for Rebecca. From the homepage the icon is a present.
4. Open it from the new icon: it opens full screen, without the address bar.
5. **Log in once more inside the icon.** On iOS a home-screen web app has its own separate cookies and storage, so the Safari login doesn't carry over. After that one login it remembers her until January.

Progress is saved **on the server**, so nothing is lost if Safari clears its data (Safari deletes site data after 7 days without use) or if she switches between Safari and the icon.

## Back up the data

Area riservata → **Scarica backup (JSON)** downloads all progress. **Ripristina backup** puts it back (type `RESET` to confirm). You can also view or export the KV data in the Cloudflare dashboard (Storage & Databases → KV → `advent-progress`).

## Anti-cheat: what is protected (honestly)

- ✅ **Dates:** the door of day D opens at 00:00 on December D, Rome time, **according to the server clock**. Changing the phone's date does nothing.
- ✅ **Secret words** are **never sent** to the browser before the day is won (tested automatically).
- ✅ **Privacy:** each login only sees its own calendar, challenges, words and photo.
- ⚠️ **Minigames:** the browser tells the server "I won", with a signed ticket the server gave out at the start. The server checks the day is open, that the ticket belongs to that user and day, and that a plausible minimum time has passed. **A determined person with developer tools could still fake a minigame win.** For a gift game between friends this is fine: they would need to read the code to cheat, and they would still only get one word.

## iPhone / Safari details

- Full-height screens use `100dvh` with `-webkit-fill-available` as a fallback. The notch and home bar use `env(safe-area-inset-*)` with `viewport-fit=cover`.
- Inputs use an 18 px font (no automatic zoom). `touch-action: manipulation` removes the tap delay.
- During games the page is locked (`position: fixed`, `overscroll-behavior: none`, `touch-action: none`), so there is no scrolling and no pull-to-refresh bounce. `touchmove` listeners with `passive: false` are only on the word search grid and the sled game.
- Game elements have no text selection and no iOS long-press callout.
- Sound effects and **music** are **off by default**, each with its own button (🔇 and ♫), and start only after a tap. The music is synthesized live with Web Audio: traditional public-domain carols (*Jingle Bells*, *We Wish You a Merry Christmas*, *Deck the Halls*) as a music box with soft bass, no audio files. It pauses when the app goes to the background. Nothing depends on vibration. To change the songs, edit `public/js/music.js`.
- Only Safari-supported APIs are used: Pointer Events, Web Audio, Canvas 2D, ES modules, `fetch`, CSS Grid and `aspect-ratio` (iOS 15+).
- One-column layout down to 320 px wide, touch targets at least 44 px, and main buttons in a sticky bar at the bottom (thumb zone).
- `prefers-reduced-motion` turns off the snow, the confetti and the animations.
- Weight: under 250 KB per page (plus the two Google Fonts). Each minigame loads only when it's opened.
- Fonts: *Mountains of Christmas* for titles and *Nunito* for text (both open licence, from Google Fonts). All artwork is original SVG drawn in code.

## Folder structure
```
content/days.js            ← ALL challenges, answers, words (SPOILER, server only)
public/                    ← the site (static)
  index.html, manifest.webmanifest, _headers, icons/
  css/style.css
  js/app.js                ← pages: home, login, calendar, day, reveal
  js/texts.js              ← every Italian text of the site
  js/admin.js, api.js, art.js (SVG artwork), sound.js
  js/games/*.js            ← the 12 minigames + runner.js (rules, timer, retry, easy mode)
  js/music.js              ← background music (public-domain carols, synthesized)
functions/api/[[path]].js  ← Cloudflare entry point for /api/*
src/server/                ← router (API), dates, normalize, crypto, store, config, photos
private/photos/            ← original photos (sent only after login)
dev/                       ← local dev server + in-memory KV
tests/logic.test.js        ← automated tests
scripts/                   ← table, photos, preview, screenshots, play-test
preview/anteprima-SPOILER.html  ← offline preview (SPOILER)
SPOILER-tabella.csv / .md  ← table of all 48 days (SPOILER)
CHECKLIST.md               ← what you must do by hand
```
