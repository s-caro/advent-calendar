# ✅ What Susanna must do by hand

Before **1 December 2026**. Detailed steps are in [README → Deploy step by step](README.md#deploy-step-by-step-free).

## Accounts
- [x] GitHub: code pushed to `s-caro/advent-calendar`
- [ ] Cloudflare: create a free account at https://dash.cloudflare.com/sign-up

## Cloudflare setup (one time, about 15 minutes)
- [ ] Storage & Databases → KV → create the namespace `advent-progress`
- [ ] Workers & Pages → Create → Pages → Connect to Git → choose the repo
      - Framework: None · Build command: empty · Output directory: `public`
- [ ] Pages project → Settings → Bindings → KV namespace: name `ADVENT_KV` → `advent-progress`
- [ ] Settings → Variables and Secrets (type **Secret**):
      - [ ] `PASSWORD_LUDOVICA` = Ludovica's password
      - [ ] `PASSWORD_REBECCA` = Rebecca's password
      - [ ] `ADMIN_PASSWORD` = (your own private password)
      - [ ] `SESSION_SECRET` = (a long random string, 40+ characters)
      - [ ] optional: `ALLOW_MISSED_DAYS` = `false` if a missed door should close
- [ ] Deployments → Retry deployment (so the settings apply)

## Check
- [ ] Open the `…pages.dev` address on your iPhone in Safari: homepage OK
- [ ] Log in as Ludovica: the calendar shows 24 locked doors
- [ ] Area riservata → admin password → Modalità test: try a riddle and a minigame for each of them, on a few dates
- [ ] Add to Home Screen on your iPhone and check the login works inside the icon too
- [ ] Read `SPOILER-tabella.csv` and change any riddle or word you don't like (in `content/days.js`, then push)

## Before the start
- [ ] Area riservata → **RESET TOTALE** (type `RESET`) on 30 November
- [ ] Send Ludovica and Rebecca the link and tell each of them her password (in person, not in a group chat 😉)
- [ ] Tell them: Safari → Share → Add to Home Screen, then log in once inside the icon

## During the advent
- [ ] When they tell you a word, check it in Area riservata (the tables show each day's word and when it was solved)
- [ ] If something goes wrong: Area riservata → the day → **Sblocca** / **Segna risolto** / **Reset**
- [ ] Optional: download a backup (Scarica backup) once a week
