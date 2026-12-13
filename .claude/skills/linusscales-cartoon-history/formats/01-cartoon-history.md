# Format 1: Cartoon History

Hand-drawn 2D cel animation telling true stories with a shocking hook and a twist ending. It looks like a premium animated film, not "AI content", which is exactly why people stop scrolling.

**Best for:** survival stories, history, scams, crimes, heroes, "the person who...". In ads: origin stories, "the problem people suffered for 100 years", before/after told as a story.

## The look

- Hand-drawn 2D cel animation, cinematic framing
- Bold, slightly uneven black ink outlines; angular, expressive character design (long noses, heavy brows, exaggerated hands)
- Crosshatch / ink-line shading on faces and clothes
- Flat painted backgrounds with soft gradients; warm dusty palette (peach, ochre, burnt orange) or a cold palette with ONE warm light source
- Dramatic lighting: low sun, rim light, firelight
- Limited animation: held poses with small movements (breath, blink, hand, hair, snow), slow camera push-ins, quick crash-zooms on key moments
- Close-ups do the acting. Faces carry the emotion

**Captions:** yellow (#FFD60A), bold rounded sans-serif, thick black stroke, 1-3 words at a time, lower-middle of the frame.

## Story structure (30-60 s)

| Beat | Seconds | What happens |
|---|---|---|
| Hook | 0-3 | The strangest image of the whole story, shown before any context. ("She squeezes a tiny bit of toothpaste onto her tongue. That's dinner.") |
| Context | 3-10 | Where, when, who. One line with place + year on screen |
| Stakes | 10-25 | What goes wrong, then worse. Concrete details: numbers, temperatures, days |
| Turn | 25-40 | The decision or the twist nobody expects |
| Payoff | last 3-5 s | The ending that answers the hook question, with one line that hits |

**Hook formulas:**
- Start on the weirdest physical action, explain it after ("He paid to feed the men who wanted him dead.")
- A number that sounds impossible ("39 days. One tube of toothpaste.")
- A question the title promises to answer ("Why millions cheer for a real killer")

**Titles:** short, emotional, ends with one emoji. "She Ate Toothpaste for 39 Days 😨", "He Scammed The Wrong Cowboy 🤠".

## Prompt templates

**Style lock (image model, 9:16, high resolution).** Generate the main character first, then pass it as the reference image into every shot.

```
Hand-drawn 2D cel animation still, cinematic film frame. Bold uneven black ink outlines, angular expressive character design, crosshatch ink shading on the face and clothes, flat painted background with soft gradient, warm dusty palette of peach, ochre and burnt orange, one strong warm light source, high contrast. [ERA AND PLACE]. Main character: [AGE, LOOK, CLOTHES, ONE SIGNATURE DETAIL like a red scarf or a bandaged arm]. [EXPRESSION]. Medium close-up, 9:16. No text, no logos, no watermark.
```

**Shot (image-to-video model, 9:16, 4-6 s, no audio).**

```
2D cel-animated shot in the exact style of the reference image: bold ink outlines, crosshatch shading, flat painted background, same character design and palette. [ONE ACTION: e.g. close-up, she slowly squeezes a toothpaste tube onto her tongue and closes her eyes]. Limited animation: held pose with subtle movement, [CAMERA: slow push-in / static / quick crash-zoom]. [LIGHT: low sunset rim light]. Cinematic framing. No on-screen text, no logos, no speech.
```

**Establishing shot:**

```
2D cel-animated wide shot in the exact style of the reference image. [PLACE, e.g. a crashed small plane half-buried in snow between tall pine trees], tiny figures by a campfire, long shadows, painted sky gradient. Very slow drone-like push-in. No text, no logos.
```

## Voice

Calm, slightly dramatic storyteller. Male or female, mid-pace (about 2.5 words/second), short pauses before the twist. Present tense ("She squeezes...", "Six men ride up").

## Music

"Tense cinematic underscore, low strings and soft percussion, minimal, no vocals, builds slightly toward the end." Keep it low.

## Shot count & cost guide

- 45 s video ≈ 10-12 shots of 4-5 s
- Draft every shot at low resolution first; render the 1080p finals only after the edit works

## Mistakes to avoid

- Characters changing face between shots → always pass the style-lock reference
- Too much motion → this style feels premium BECAUSE it's mostly held poses
- Starting with "In 1963..." → never. Start with the strange image, put the year on screen in shot 3-4
- Generic stories → pick stories with one unforgettable physical detail (toothpaste, a coffin, a medal)
