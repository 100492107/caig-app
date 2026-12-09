# Cara + Lila: the daily routine

The plan is `CLAUDE.md`. This is how to run it, day to day.

## What's in this folder

| File | What it is |
| --- | --- |
| `products.csv` | Every product: price, date checked, link, status (test / winner / dropped) and results |
| `videos.csv` | Every posted video and its numbers. Fill in daily. |
| `story.md` | Who Cara and Lila are, Flat 4B, running gags, voice lines, the rules |
| `videos/<id>.json` | One file per video: the script, beats and product |
| `assets/` | Character cut-outs (`cara/`, `lila/`), product photos (`products/`), backgrounds (`world/`), voices (`voice/<id>/`) |
| `out/` | Finished MP4s, ready to schedule |
| `video/` | The Remotion renderer (you shouldn't need to touch it) |

## Your 2 hours

| Time | You do | Claude Code does |
| --- | --- | --- |
| 0:00–0:15 | Paste yesterday's numbers (views, watch time, follows, comments, shares, saves, clicks, orders, commission). Reply to top comments as Cara or Lila. | Updates `videos.csv` and `products.csv`, works out £ per 1,000 views |
| 0:15–0:35 | Type **today**. Approve or change the 3 scripts. **Open every product link and check the price yourself.** | Proposes 1 A, 1 B, 1 C with captions for every platform |
| 0:35–1:05 | Watch each video once and ask for fixes | Writes the JSON, makes the voices, renders to `out/` |
| 1:05–1:35 | Schedule all 3 (about 8am, 12pm, 7pm). Cross-post to Shorts and Pinterest. Set the comment keyword. | — |
| 1:35–2:00 | Approve extra videos until 9 are banked | Renders the bank |

**Sunday:** type **sunday** for the kill and scale report (6 lines) and next week's mix.

## Rendering a video

From the `caig-app` folder:

```bash
npm run video -- test-a
```

It reads `cl/videos/test-a.json`, writes `cl/out/test-a.mp4` (about 30–40 seconds) and prints a checklist. Anything marked **!** needs your eyes before you schedule it: usually today's price, the link, missing art, or no voice.

To preview and tweak in a browser instead:

```bash
cd cl/video && npm run studio
```

## Exporting for posting

`cl/queue.csv` is the running order. Each row is one post: the order, the date, the time, the post (a file in `cl/slides/`), the platforms (`tiktok|instagram|shorts|facebook|x|pinterest`), the status and a note. Only rows marked `ready` are exported.

From the `caig-app` folder:

```bash
npm run export
```

For each post, in order, this writes `cl/export/<order>_<date>_<time>_<post>/` containing:

- `tiktok/`: the slides at 1080×1920
- `instagram/`: the same slides at 3:4 (1080×1440). Each slide sits on a blurred copy of itself, so no words get cropped.
- `shorts.mp4`: every slide, timed to be read. It also works as a Reel or a TikTok video.
- `pinterest.jpg`: slide 1 at 2:3 (1000×1500), only if Pinterest is in the row
- `captions.txt`: the caption, hashtags, AI and Ad lines, and a checklist for each platform

It also builds **`cl/export/index.html`**, the posting sheet. Every post is on one page in posting order, with thumbnails, a Copy button for each caption, and a tick box for each platform. Open it, post each one, tick it off, then set that row to `posted` in `queue.csv`.

To export some posts only: `npm run export -- the-deposit-p1 the-deposit-p2`. If a post's slides have changed since they were last rendered, the export re-renders them first.

The wording for each platform lives in the `post` block of each slide file. If a post has no `post` block, its `caption` is used everywhere.

### The Cara & Lila Studio app

The app is published at https://claude.ai/artifact/KufrVBa9N8W7h2te7iLCa7. The source is `cl/app/index.html`. To install it, open the link in the Claude desktop app and choose **Install as app**. Allow access once, and it lives in your Dock.

It reads `cl/export/manifest.json` from your Mac, so each new export appears on its own within a few seconds.

- **Left:** the release schedule, with Today, Overdue and Posted tags.
- **Middle:** the post on a phone, swipeable, in the 9:16 TikTok or 3:4 Instagram version.
- **Right:** a tab for each platform, with:
  - your account link and the upload page
  - the files, with Show in Finder
  - the title and caption, each with Copy
  - the checklist
  - **Mark as posted**

Marking a post saves the time to `cl/posting-log.json`. When every platform for a post is marked, its row in `queue.csv` switches to `posted`. **Re-export** runs `npm run export` for you. **Accounts** saves your profile links to `cl/accounts.json`.

## Before anything goes out

- The product in the video is the exact one the link goes to, at today's price.
- The "Ad" label is on any video with a product; "AI-generated characters" is on every video. Both are burned in automatically.
- The platform's own AI and paid-partnership toggles are switched on as well.
- No "I use this", no "review", no health or miracle claims.

Claude Code never posts, buys or signs up for anything. You do.

## Calendar and Money (in the Studio app)

- **Calendar** shows everything in `queue.csv` by month (drafts dashed, ready gold, overdue red, posted green), plus the streak, on-time rate, posts this week and the ready bank (target 9).
- **Money** shows income this month, all time and this tax year, the stage ladder to £300k, a checklist for every way of getting paid (`monetisation.json`), a "what it takes" calculator, and a form that logs payments to `income.csv`.
- The rules behind it: `business.md`. Products waiting for checks: `products.csv` and `product-research.md`.

## Products inbox

In the Studio app's **Products** tab, drop a product photo or an affiliate link, then add today's price and the commission. It's saved to `products.csv` with status `inbox`, and the photo goes to `assets/products/`. When you say "today", Claude Code starts with any `inbox` products: it writes a "£20 fix" slideshow and a Cara vs Lila for each, and says whether the product fits a series in `slides/slate.md`. "Copy a request for Claude" on a product card gives you a ready-made message for the same thing.

**Product posts fill themselves in.** A product slide in a slideshow names its product by ASIN (`"product": {"asin": "…"}`). When it renders, the photo, name and price come from `products.csv`. On each product card in the Products tab you can type today's price and the commission, then press Save (this sets the date checked to today), and drop or click to add the product photo. Until a product has a price checked in the last 3 days and a photo, its posts render with a red DRAFT mark and `npm run export` leaves them out. Once the price and photo are in, the next export includes them, with no status change needed. Still check the price on the day you post.

## Fast-cut episodes (from 9 Dec)

Show episodes are now fast cuts: a new shot every 1–3 seconds, made from our fixed stills and Cara and Lila's 9 fixed expressions (so faces never change), with sound effects and one music track underneath. Free Veo clips from Flow are used only for the odd wide "movie" shot.

- The script is `cl/cuts/<id>.json`: one entry per shot (picture, camera move, line, Dev text, sounds).
- `npm --prefix video run voices -- <id>` makes the voices. `npm --prefix video run cut -- <id>` renders `cl/out/<id>.mp4`, and each shot is lengthened to fit its voice.
- Sounds and music come from `cl/assets/sounds/` (kept out of git). Some music needs a credit: the render prints the exact line to paste into the caption.
- No AI label on the picture. Every caption says "AI-generated characters", and you switch on each platform's AI-content setting when posting. The "Ad" label stays on the picture for ads.

## Voices (ElevenLabs), one-off setup

1. Sign up at elevenlabs.io and choose **Starter**. The free plan doesn't allow commercial use, so check the price and commercial licence on the plan page.
2. Profile → API keys → create a key. Text to speech is the only permission it needs.
3. Make a file `cl/.env` containing one line: `ELEVENLABS_API_KEY=your-key`. Git ignores this file. **Never paste the key into chat.**
4. In the Voice Library, pick two natural British women's voices in their 20s, ideally Northern: one dry (Cara), one warm and dramatic (Lila). Send Claude the two **voice IDs**. They aren't secret.
5. Claude saves them in `cl/voices.json` and makes the voices. A 30-second episode uses about 300 characters.
