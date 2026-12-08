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

## Before anything goes out

- The product in the video is the exact one the link goes to, at today's price.
- The "Ad" label is on any video with a product; "AI-generated characters" is on every video. Both are burned in automatically.
- The platform's own AI and paid-partnership toggles are switched on as well.
- No "I use this", no "review", no health or miracle claims.

Claude Code never posts, buys or signs up for anything. You do.
