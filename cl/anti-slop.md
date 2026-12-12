# The anti-slop standard

**Every slideshow and video must pass this before it's rendered.** If one check fails, rewrite it. Don't post it and hope.

"Slop" is the feeling that nobody cared. Viewers spot it in about a second and swipe, and the next time they see the account they swipe faster. Our characters are AI, so we get less benefit of the doubt than a person filming their own flat. The writing has to be better than theirs.

## What the research says (8 Dec)

**What breaks out in our niche right now.** These are rented-flat and flatmate posts doing 150x to 2,400x the creator's usual views over the last 90 days (vidIQ outlier search, TikTok and Instagram):

- **Hyper-specific situations, not topics.** Examples: "the room of a girl who leaves at 7am and doesn't get back till 10pm"; "$250/week for this btw" over a mouldy pan; a flat covered in the landlord's laminated rules. The detail is the joke.
- **Proof, not claims.** The posts that work *show* the thing: the note, the pan, the empty room. They never just describe it.
- **"Those people" vignettes.** A run of small, real grievances (empty kitchen roll, lights left on), each with a reaction, then a call-out to the viewer ("tag your flatmate").
- **One clear feeling.** Each post has one emotion: dread, smug, broke or petty. It doesn't try to be everything.
- **Slideshows that work** (Volume tracker, 8 Dec):
  - a hook built on one narrow trope or feeling, beating vague hooks
  - a headline slide followed by one proof slide
  - the same template on every slide
  - the useful thing (the bit people save) on the last slide

**What viewers call slop:**

- **Generic writing.** A line anyone could have written, with no point of view.
- **Stitched-together images.** The pictures don't match the words, or they look like they came from separate prompts.
- **No story.** Nothing changes from start to finish.
- **Padding.** The post would lose nothing if you cut a third of it.
- **The same hook everyone else uses.** Big promises the post doesn't keep.
- **Shiny and empty.** Glossy pictures can't hide a weak idea.
- **Continuity mistakes.** Outfits, rooms or the time of day change for no reason; something is in one shot and gone in the next.

Sources: vidIQ outlier search (run 8 Dec); tryvolume.app/working/slideshows (measured 8 Dec); easyviral.ai and reap.video guides on AI slop; NPR, Aug 2025.

## The 10 checks

1. **The "only us" test.** Could another account post this line word for word? If yes, rewrite it with something only Flat 4B has: Dev's "x", the radiator that only works after two kicks, Cara's tape measure, Lila's candle budget, Biscuit, the 11mm gap under the front door.
2. **A story, not a list.** Someone wants something; something gets in the way; something changes; there's a payoff. Even a ranked list must escalate and end on a turn.
3. **Every slide earns its place.** Each slide adds new information or raises the stakes. If you can delete it and lose nothing, delete it. Five strong slides beat eight.
4. **The last slide turns.** The ending reframes everything before it: a reveal, a reversal, or the other character's reaction. Never end on a summary or a hashtag thought.
5. **Words and picture do different jobs.** The picture shows the feeling; the text gives what the picture can't (time, the text message, the number). Never write text that describes the picture.
6. **The picture must literally match the words.** If the text says 11:52pm, it's dark outside. If it says the kitchen, it's the kitchen. If Biscuit is mentioned, Biscuit is in the shot.
7. **Script first, pictures second.** Write the script, then make a shot list for that script, then generate the shots in one Flow session with the same references. **Never build a story from leftover bank images.** The bank is only for one-off reaction slides.
8. **Continuity bible.** One post is one moment: same outfits, same room set, same time of day, unless the story says time has passed (and then the text says so). Props carry over: if Cara holds the tape measure on slide 2, it's in her hand or pocket after that. Check this before generating images, and again on the contact sheet after.
9. **People talk like people.** British, short and lowercase where it fits. Dev texts like a 50-year-old man on WhatsApp. Cara is dry and says less than you expect. Lila is earnest and a bit dramatic. No explaining the joke. No emojis in the slide text; the caption can have one.
10. **Specific numbers beat adjectives.** "14 degrees" beats "freezing". "£4.99" beats "cheap". "9 hours" beats "no time". Numbers in a story are made up and that's fine; facts about products are never made up.

## The gate (run it on every script before images)

Score each item yes or no. **Anything below 9 out of 10 gets rewritten.** Then run the six fizz checks in `cl/fizz.md`; every one must be a yes.

- [ ] Slide 1 has the most expressive face *and* a hook a stranger gets in 2 seconds
- [ ] It passes the "only us" test on every line
- [ ] It has a want, an obstacle and a turn
- [ ] No slide can be cut
- [ ] The last slide reframes the post
- [ ] Every image matches its words literally (time, place, props, who's there)
- [ ] Continuity holds: outfits, room, light and props
- [ ] It sounds like the characters, not like a caption generator
- [ ] It uses at least one specific number or detail
- [ ] It ends with something people genuinely want to answer in the comments

## The contact-sheet check (after rendering)

Look at all the slides side by side, small, and check these:

- Is any face off-model?
- Are there extra fingers or melted props?
- Does the outfit jump between slides?
- Does any text cover a face?
- Does the story read with the sound off, at a swipe a second?

If any answer is wrong, regenerate that shot. Don't explain it away.

## Banned

- **Hooks:** "Signs you're…", "POV:" with nothing specific after it, "You won't believe…", "Nobody is talking about…", "Things that just make sense"
- **Content:** jokes that are already all over the internet (the radiator is "decorative", "the damp is character")
- **Images:**
  - characters smiling at the camera for no reason in the middle of a story
  - the same image twice in one post
  - the characters standing in a room that doesn't match the script
