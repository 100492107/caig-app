# Pace and edit targets (measured 10 Dec 2026)

Measured from Joe's two reference videos (the haircut and mould explainers) against our FTX test. Measured, not guessed:
- **Speech:** word timings from Whisper.
- **Picture changes:** frame differences at 10 per second.
- **Sound hits:** audio onsets.

| | Haircut ref | Mould ref | Our FTX test | **Target** |
| --- | --- | --- | --- | --- |
| Length | 47s | 66s | 72s | **62–70s** |
| Words a second | **3.9** | **3.9** | 2.5 | **3.8–4.0** |
| Pauses over 0.35s | 0 | 1 | after every line | **0–2 per video, only for a planned beat** |
| First word | 0.0s | 0.0s | 0.3s | **0.0s: the voice starts on frame 1** |
| Words in the video | 168 | 241 | 141 | **230–260** |
| A new picture or state | about every 0.8–1.3s | the same | every 3–4s (our count is inflated by caption pops and mouths) | **every 0.8–1.2s** |
| Sound hits a second | 2.3 | 2.5 | 1.9 | **2.5+** |

## What the references actually do (from their frames)

1. **The picture illustrates the exact phrase being said, every second.**
   - "girls" → four girl avatars pop in around him
   - "lean face" → green lines draw on his jaw
   - "99%" → a grid of 100 heads, 99 red and 1 green
   - "every day" → a weekday calendar with a bottle on each day
   - "too often" → a red ✗
2. **The speaker is mostly not on screen.** The haircut man is faceless; the mould video is a 3D scene. **The voice carries the personality; the pictures carry the information.**
3. **One scene evolves instead of cutting away.** The same wall gets mould, then roots, then roots turn red, then week pills. That's cheap: one picture plus code-drawn changes.
4. **Text:**
   - the haircut video: one or two words of caption at a time, plus a short label pill on the picture
   - the mould video: a headline with one coloured keyword, plus a sub-line that changes every phrase
5. **A constant music bed** under the voice, and a sound on every change.
6. **A persistent number badge** (1, 2, 3) when it's a list.

## What changes in our videos

- **Cara and Lila become voices first.** Their faces appear only for reactions: the hook, a gasp, an eye-roll, the twist, the ending question. That's 3–6 face cut-ins a video, with no mouth movement and a jump-zoom or shake on the cut. The rest of the time the screen shows what they're talking about.
- **Every phrase gets a visual**, either code-drawn (free) or a picture we generate once and reuse.
  - **Code-drawn, free:** icon grids, calendars, phone screens, charts, price tags, receipts, bank statements, ticks and crosses, counters, timelines.
  - **Generated pictures (about 4–8 per video):** recurring scenes in one style, reused across videos. For example: a courtroom, a trading floor, a bedroom with a laptop, a shop till, a city at night.
- **Voices:** about 4 words a second, no gaps, and lines that cut in on each other. Written with reactions: gasps, scoffs, laughs, whispers.
- **Music:** a modern beat under the whole video (not library comedy tracks), with drama stings on the twists.

---

## Joe's 3 skit references (measured 10 Dec)

| | Christmas shopping skit | "Did you get my text?" skit | "Too broke for me" trading skit |
| --- | --- | --- | --- |
| Length | 61s | 30s | 45s |
| Hard cuts a second | **1.0** (61 cuts) | 0.2 | 0.5 |
| A picture change every | **0.4s** | 0.9s | 0.7s |
| Words a second | 2.1 (dialogue, with action between lines) | 1.8 | 2.0 |
| Sound hits a second | 2.0 | 2.3 | 1.9 |

**What they do:**
- **Pixar-style 3D characters that actually move** (AI video clips): head turns, eye-rolls, cars, crowds. The lip-sync comes from the video model, so the mouths look natural.
- **A short story with characters and a twist or punchline** at the end ("we're going to my mum's for dinner"; "I saw it, I just didn't feel like answering").
- **Extreme close-ups for reactions** (eyes, a hand on a button, a gasp), cut in between lines.
- **Captions:** 2–3 words, one coloured keyword.
- Slower talking than the explainers, but more happening on screen.

**Watch out:**
- The trading skit is the "broke, then I learned to trade, now I have a supercar" story. We can't copy that message: it implies easy returns and would fail the FCA's fair, clear and not misleading test.
- We can copy the structure: a money story with a twist.

**Cost of real animation (priced 10 Dec, ElevenLabs, per clip of a few seconds, before generating):**
- LTX 2 Fast: about 1,450 credits
- Kling 2.5 Turbo: about 2,100
- Veo 3.1 Lite: about 2,400
- Seedance 2.5 Flash: about 9,200

**What a video costs:**
- **A full skit** like the Christmas one needs about 15 clips, so about 30,000 credits a video. That's more than a month of the current Starter plan.
- **A hybrid** needs only 4–6 clips for the hook, the reactions and the twist, with stills and code-drawn edits for everything else. That's about 9,000–13,000 credits a video.

## The cheaper way (Joe, 10 Dec): quality from the edit, not from paying per shot

1. **The shot multiplier (free).** Every picture or clip is used 3–4 times: wide, medium, extreme close-up (eyes, a hand, a price tag), plus mirror, speed ramp, whip-pan, snap zoom, shake and flash frames. A cut every 0.4–0.8s with a sound on every cut. That's how the Christmas skit gets 61 cuts out of far fewer clips.
2. **Fake motion on stills (free):**
   - depth parallax, so the camera seems to move through the picture
   - blinks, using one eyes-closed version per pose
   - breathing, hair sway, head tilts
3. **A reusable library, made once:**
   - **Stills:** about 60 Pixar-style stills of Cara and Lila (poses and reactions in their flat, a café, on the phone, in bed with the banking app), plus about 20 money scenes. About 127 credits each, so about 10,000 once.
   - **Reaction clips:** about 10 animated clips of their signature reactions (Lila's gasp, Cara's eye-roll, both losing it, the slow turn to camera). At about 1,500–2,100 credits each, that's about 15,000–20,000 once.
   - Then they recur in every video, like the brand's own memes.
4. **Per video after that:** 0–1 new clip plus 2–4 new stills, about 500–2,500 credits.

**Not an option:** generating video on this Mac. It's an M1 Pro with 16 GB of memory and 33 GB of free disk, so open-source video models would be far too slow, or wouldn't fit.

## Correction (10 Dec): it's free with the tools already connected

- **Stills:** Nano Banana in Joe's Google Flow costs 0 credits, so the 80-still library is free.
- **Reaction clips:** Veo 3.1 Lite in Flow gives 5 free 8-second clips a day, with voices. Use Frames mode from our Flow stills to keep the 3D look. That's 10 reaction clips in 2 days for free, then 5 new clips a day for the videos.
- **Editing:** Remotion, free, already built in `cl/video/`. Plus the linusscales skills in `.claude/skills` for video structures.
- **Background removal:** Canva.
- **No fal.ai** (Joe, 8 Dec). ElevenLabs credits go on the voices only.
- Don't push Flow faster than a person would: one burst of scripted submissions was flagged as "unusual activity". Protect Joe's Google account.
