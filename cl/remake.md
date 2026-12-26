# Remakes: our own version of what Pamelys sells (26 Dec 2026)

**Status: proposed. Waiting for Joe's yes on the first one.** Joe sent pamelys.com as "a good base for what the Studio should be producing", without paying for it.

## What Pamelys does

- You give it a viral video (a link, a file, or one from its library). It keeps the shots, the style and the pacing, and swaps in your product or character.
- Its headline example is 8 seconds: a Disney-style woman and her ginger cat on a sofa. Other examples run about 4 to 15 seconds.
- Prices seen on its site on 26 Dec: £44, £79 or £149 a month, for up to 44, 100 or 230 videos. The view counts and user numbers on its site are its own claims.

## What we have, and what's missing

| Their step | Ours |
| --- | --- |
| Find a viral format | TikTok read directly in the browser, vidIQ, Joe's saved videos (`saved-videos.md`) |
| Break it into shots | Claude Code, from the frames and the words |
| Moving shots | Google Flow, Veo 3.1 Lite: 5 free 8-second clips a day on Joe's account (checked 9 Dec; check the balance each time) |
| Same characters every time | Our Cara, Lila and Biscuit stills as the first frame of each clip |
| Cuts, captions, hook | Our Remotion templates (`type: 'clip'` in `Tea.tsx`, and `npm run episode`) |

**The gap is movement.** Our videos are mostly still pictures with moving mouths. Theirs are characters doing things.

## The rules

1. **Take the structure, never the content.** Number of shots, seconds per shot, camera angles, when the twist lands. Never their characters, words, footage, music or the joke itself.
2. **3 or 4 shots, 8 to 20 seconds.** One idea, understood with the sound off. The twist is in the last shot.
3. **It's still ours:** Cara, Lila or Biscuit, and one of the six pillars. If there's a fact in it, it's checked and logged as usual.
4. **AI label** in the caption and in each platform's setting.
5. **Free only.** Slow and steady in Flow, never working round its limits. If the day's credits run out, it waits until tomorrow.
6. **These grow followers; they don't earn from views.** TikTok Creator Rewards needs videos over a minute, so remakes sit beside the 60 to 75 second videos and don't replace them. The minimum standard in `tea.md` still holds for the long ones.

## The first one: "Biscuit has a rule"

Pillar: Skint glow-up. About 14 seconds. The shape is a pet and its owner in four quick shots. The story is ours: waiting a day before you buy, enforced by a cat.

| Shot | Seconds | What moves | Words on screen |
| --- | --- | --- | --- |
| 1 | 0–3 | Cara on the sofa at night, face lit by her phone, thumb coming down slowly | POV: it's 1am and it's in your basket |
| 2 | 3–6 | Close on Biscuit: his eyes open. He looks at the phone, then at her | (none) |
| 3 | 6–10 | One ginger paw presses the phone face down on the cushion. Cara stares at him | "Ask me tomorrow." |
| 4 | 10–14 | Morning light. Cara picks up the phone, frowns at it and puts it down. Biscuit looks smug | She did not want it tomorrow. |

- **Caption:** Biscuit's rule: wait a day before you buy it. What's in your basket right now? AI characters.
- **Needs:** 4 first frames (free images in Flow), 4 clips (4 of the day's 5), then our captions and sounds.
- **Judge it on:** follows and shares, against our long videos' figures.
