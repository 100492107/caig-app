# Cara + Lila: social playbook

Written 8 Dec 2026, from Joe's research: the editor/researcher article, the Monid research prompt, the linusscales video kit, three linusscales skills, and the "two-slide post" example. This file is how we post. `CLAUDE.md` is still the business plan.

## The big change: slideshows first

Photo carousels (TikTok photo mode, Instagram carousels) cost almost nothing to make. Each one is a few images plus text. That fits our edge (volume plus fast learning) better than anything else:

- **Test a hook as a slideshow first.** It is cheap, so we can test many hooks.
- **Animate only the winners.** A hook that wins as a slideshow earns a paid video version. Paid video credits go only on proven ideas.

## The formats

| Format | Job | Cost | Shape |
| --- | --- | --- | --- |
| **D. Slideshow** (new) | Follows, saves, sales | Free (Flow images, Remotion stills) | See the four templates below |
| **A. The £20 fix** (video) | Sales | Paid, for winners only | "Fail first, then the fix" (from the stickman explainer): the obvious bodge fails in a funny, visible way, then Cara or Lila shows the real fix with the product |
| **B. Cara vs Lila** (video) | Comments | Paid, for winners only | Same budget, two picks, "Who wins?" |
| **C. Flat 4B moment** (video) | Shares, attachment | Paid, for winners only | "3D family moment" structure: one small everyday moment, no plot, music only, and the product as the gift or reason for the moment. For example, Lila secretly fixes Cara's cold room the night before Christmas. |

### Slideshow templates

| Template | Slides | Job | Example |
| --- | --- | --- | --- |
| **D1. Ranked** | 5–7 | Follows, comments | "Texts from our landlord, ranked", "Rental crimes in Flat 4B, ranked" |
| **D2. Two-slide twist** | 2–3 | Reach, follows | Slide 1: a relatable line over a close-up face ("I'm not putting the heating on till December"). Slide 2: the twist or the fix. |
| **D3. £20 fix list** | 5–8 | Saves, sales (an ad) | Slide 1: the problem plus a reaction face. Then one slide per product: the problem, the fix, the real product photo, the price. Last slide: "Comment FIX". |
| **D4. Cara vs Lila picks** | 4–6 | Comments | One slide per budget (£10, £20, £30), useful vs beautiful. Last slide: "Who wins?" |

**Daily mix (until the numbers say otherwise):** 2 slideshows (1 D3 money post, plus 1 of D1, D2 or D4 for the audience) and 1 video. Post on TikTok and Instagram. Videos also go to Shorts, and D3 goes to Pinterest. The kill and scale rules apply to slideshows exactly as they do to videos, using £ per 1,000 views.

## Rules for every post

**First, every script must pass the anti-slop gate in `cl/anti-slop.md`** (9 out of 10 or it gets rewritten). Script first, then a shot list, then images made for that script.

These come from the kit and the skills, and they match `story.md`.

1. **Slide or frame one is the most expressive face or the strangest image.** Never a logo, a title card or a wide shot.
2. **Open one question and answer it at the end.** The last slide or the last 3 seconds pays it off.
3. **No text inside generated images.** Every image prompt ends with "no text, no logos, no watermark". We add all words in Remotion.
4. **Text looks native to TikTok:** white with a black outline, or black on a white box, short lines, and one highlighted word.
5. **Same references every time.** Every image of Cara or Lila uses the locked faces. Consistency beats quality.
6. **Hold the payoff.** Videos hold the final reaction for 2–3 seconds. In slideshows, the payoff gets its own slide.
7. **Sound is half the video.** Videos get sound effects on every action and a music bed. Slideshows get a trending sound, which Joe picks in the app.
8. **Labels.** The caption always says "AI-generated characters", and Joe switches on TikTok's AI-generated content setting when posting (Joe's call, 8 Dec: no label on the slides themselves). Product posts carry "Ad" on the slides, and Joe switches on TikTok's commercial content disclosure when posting.
9. **The product never pretends.** Cara and Lila never say they've used it. The exact product is shown at today's price.

## Making images (free): Nano Banana 2 in Google Flow

- **References to attach every time:** `assets/cara/face-lock-3d.png` or `full-body-3d.jpg`, and `assets/lila/face-lock-3d.png` or `full-body-3d.jpg`. Add `assets/duo/test-sofa.jpg` for scenes with both of them and Biscuit.
- **Prompt shape:**

  ```text
  High-end 3D animated feature film still, the exact characters from the reference images (identical faces, hair, freckles, jewellery, outfits). [SCENE: where, what they're doing, ONE clear emotion on the face]. [LIGHT]. Vertical 9:16, faces in the upper half, room for text in the lower third. No text, no logos, no watermark.
  ```

- **Who runs it:** Claude drives Flow in the browser pane once Joe has signed in to Google there. If that doesn't work, Joe runs the prompts and drops the images into `cl/assets/flow/`.
- **The reaction bank** (built 8 Dec, in `assets/flow/`) is only for one-off reaction slides. Stories get their own shots, made after the script is written. The bank: 12 shots, all free. Cara reading a phone text and wincing. Lila reading a text, horrified. Both staring at a damp patch. Cara with the tape measure, deadpan. Lila lighting a candle, blissful. Both under one duvet on a cold night. Biscuit judging from the windowsill. Cara and Lila arguing over two products. Both laughing on the sofa. Opening a parcel. Shivering by the radiator. Cheers with mugs.

## Making slideshows

```bash
npm run slides -- <id>   # reads cl/slides/<id>.json, writes cl/out/<id>/01.png …
```

Each slide gives its image and focus, optional text blocks (`*word*` is highlighted), an optional Dev text, and an optional product price tag. See `cl/slides/test-dev-texts.json`.

## Video (paid, for winners)

- **The tool:** vidIQ `vidiq_generate_video` with MiniMax H3. One 6-second clip costs 36 credits (quoted 8 Dec), with the Flow still as the first frame. Draft at the lowest resolution first.
- **Shape:** 4–6 seconds a shot, one action per shot.
- **Assembly:** Remotion adds the shots, captions, voice, sound effects and labels.

## Blender: not now

It isn't installed. More to the point, the Blender channels that go viral use blocky, game-style models that are easy to build. Turning Cara and Lila into rigged 3D models would take weeks and wouldn't look like the locked characters. We'll look at it again at stage 3.

## Weekly research (Sunday)

This adapts Joe's Monid research prompt:

1. Build 8 search phrases for UK renting, home-fix and cheap-finds content.
2. Pull the top posts from the last 30 days.
3. **Outlier score** = views ÷ the account's median views over its last 10 posts. Keep the top 10, preferring small accounts.
4. **Teardown** of each one: the hook word for word, the structure, the slide or shot count, the sound, and the top comments.
5. **Patterns:** what appears in 4 or more of the 10 is a pattern; in 2 or 3, a signal; once, noise.
6. **Gaps:** questions people asked again and again in the comments that no video answered. These become our next topics.
7. **Rules:** copy structure, never words. Every number has a source and a date. Mark everything as DATA or GUESS.

**Tools:** Monid (balance about $1, so use it sparingly). vidIQ has a TikTok and Instagram outlier search; check its credit cost before running it.
