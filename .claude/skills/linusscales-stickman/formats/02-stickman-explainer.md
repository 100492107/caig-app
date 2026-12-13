# Format 2: Stickman Explainer

A simple 2D stickman-style character living in a bright 3D game-like world, explaining why something works the way it does. Dumb-simple character plus a clever answer = massive watch time and rewatches. Some shorts in this style pass 10M+ views.

**Best for:** "why does X look like this", inventions, engineering, weird rules, money and business mechanics. In ads: "why [product] works", "the trick [industry] doesn't want you to know", a product's mechanism explained in 30 s.

## The look

- **Character:** a flat 2D cartoon character with a big round white head, dot eyes, simple expressive mouth and eyebrows, stick-thin limbs, ONE signature outfit item. Design your OWN: a colored beanie, a bow tie, a hard hat, a scarf, a backpack. Never copy an existing channel's character
- **World:** bright, clean 3D environments like a cozy simulation game: blue sky, green grass, simple props, soft shadows, slightly toy-like
- 2D character composited on the 3D world gives the signature look
- Expressions do the comedy: smug, shocked, sweating, deadpan side-eye to camera
- Fast pacing: a new shot every 1-2 seconds, lots of reaction close-ups
- Diagrams appear inside the world (a chalkboard, a sign, a blueprint), not as overlays

**Captions:** white, bold, black stroke, ONE word at a time, center of the frame.

## Story structure (40-60 s)

| Beat | Seconds | What happens |
|---|---|---|
| Hook | 0-2 | The thing everyone has seen but never questioned, shown in action ("Roller coaster loops aren't circles.") |
| The naive version | 2-12 | The character tries the obvious solution. It fails in a funny, physical way |
| Consequence | 12-25 | Why it failed (in one simple sentence), what it cost him |
| The clever fix | 25-45 | Someone smarter (a rival character, a scientist) shows the real solution with a simple diagram in the world |
| Payoff | last 3-5 s | A punchline: the character's reaction, or a callback to the hook |

**Hook formulas:**
- "This shape saved [thing]"
- "Why [everyday thing] is actually [surprising]"
- "The [person] who only [weird action]"
- Start mid-action with the failed version already happening

**Titles:** plain and curious, no emoji needed. "This Shape Saved Roller Coasters", "The Burglar Who Only Moved Furniture".

## Prompt templates

**Character sheet / style lock (image model, 9:16).** Generate once and reuse forever. This character IS the channel.

```
Original 2D cartoon character for an animated series: big perfectly round white head, small black dot eyes, simple thick-line eyebrows and mouth, stick-thin black arms and legs, wearing [SIGNATURE ITEM, e.g. a green beanie and a tiny orange backpack]. Flat colors, clean bold outlines. Show front view, side view and 4 expressions: smug, shocked, sweating, deadpan. Plain light background. No text, no logos.
```

**Scene still (image model, 9:16):**

```
The character from the reference image, flat 2D, composited into a bright 3D environment that looks like a cozy simulation video game: [SCENE, e.g. a half-built wooden roller coaster on a grassy hill, blue sky, small trees]. Soft daylight, soft shadows, toy-like materials, clean and colorful. Character is [ACTION + EXPRESSION]. Vertical 9:16 framing, character in the lower-middle third. No text, no logos.
```

**Shot (image-to-video, 9:16, 3-5 s, no audio):**

```
Animate the reference image. The flat 2D character [ONE ACTION: e.g. proudly sends a tiny cart down a perfectly circular loop, the cart crashes at the top]. The 3D world stays stable; light camera move [slow pan / quick zoom to his face]. Snappy cartoon timing, exaggerated expression change at the end. No on-screen text, no logos, no speech.
```

**Reaction close-up:**

```
Close-up of the character from the reference image looking directly at the camera with a deadpan side-eye, tiny sweat drop, 3D world softly blurred behind. Hold for 1 second with a small blink. No text.
```

## Voice

Upbeat, slightly sarcastic narrator, fast (about 2.8-3 words/second). Comedic timing: short pause before the punchline. Third person ("He builds the perfect loop. It costs him everything.").

## Music

"Playful plucky pizzicato and light percussion, quirky, 110 bpm, no vocals" plus cartoon sound effects (boing, crash, whoosh) on the actions.

## Shot count & cost guide

- 50 s ≈ 20-25 short shots (many are 1-2 s reaction holds you can cut from longer clips)
- The world can be reused across a whole series, so generate a set of 5-10 environment stills once

## Mistakes to avoid

- The character looking different every shot → always pass the character sheet
- Explaining with talking only → SHOW the failure physically, then the fix
- Slow pacing → if nothing changes for 2 seconds, cut
- Over-detailed character → the simpler the face, the funnier the expressions read on a phone
