# Remakes: our own version of what Pamelys sells (26 Dec 2026)

**Status: built and ready (26 Dec). No remake has been made yet: Joe starts each one from the Studio.** Joe sent pamelys.com as "a good base for what the Studio should be producing", without paying for it.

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
3. **It's still ours:** Cara, Lila or Biscuit, and one of the five pillars in `cl/stories.md`. If there's a fact in it, it's checked and logged as usual.
4. **AI label** in the caption and in each platform's setting.
5. **Free only.** Slow and steady in Flow, never working round its limits. If the day's credits run out, it waits until tomorrow.
6. **These grow followers; they don't earn from views.** TikTok Creator Rewards needs videos over a minute, so remakes sit beside the 60 to 75 second videos and don't replace them. The minimum standard in `tea.md` still holds for the long ones.

## When Joe asks for one

He uses **Remake a viral video** on the Studio's Today page: a link (and what to make ours about), or **Make it** on a storyboard that's waiting. Pressing it is his go-ahead to make that one video with the free Flow credits. It isn't a go-ahead to post, or to spend money.

1. **A waiting storyboard** (`remake: "<id>"`): go to step 4.
2. **A link: read its shape.** Open it in the browser and watch it. Note how many shots, how long each holds, the camera angle, when words appear and when the twist lands. Don't download it. If Joe gives a video file instead, `npm run shots -- <file>` times the cuts and makes one picture per shot. If the page won't open, mark the request `failed` and say so.
3. **Write ours** as `cl/remakes/<id>.json`, built like `two-homes.json`: the borrowed `shape` in one line, 3 or 4 shots with a first frame (`start`, `ref`), what moves (`motion`) and the words, plus the `post` block. New story, new words, a pillar that's behind. Any fact is checked and logged in `cl/facts/`.
4. **Check it:** `npm run remake -- <id> --check` in `cl/video`. It checks the rules above and lists the clips still to make.
5. **Make the clips in Flow** (the logged-in browser, Frames mode, Veo 3.1 Lite, one at a time): the first frame from the reference picture, then the motion. Look at each clip: same face, no extra fingers or paws, no stray text. Save it under the name in the recipe. Stop if the day's credits run out or Flow shows a warning; set the request to `queued` with a note such as "2 of 4 clips made, carrying on tomorrow".
6. **Render:** `npm run remake -- <id>`. It adds the words, the music and level sound, and writes the captions. Watch it.
7. **Ship it** with step 7 of `cl/batch.md`. It lands in the Studio's Videos tab, in the Remakes folder.

## The first one waiting: "Biscuit has two homes"

Fakes and frauds, 14 seconds, in `cl/remakes/two-homes.json`. Biscuit tells the girls he's starving. They feed him every night. Then Lila looks through next door's window.

Judge remakes on follows and shares, against our long videos' figures.
