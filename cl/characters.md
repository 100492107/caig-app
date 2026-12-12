# Cara + Lila: character build (face lock → full body → sheet)

Stylised look, as frozen in `CLAUDE.md`. The method borrows the 3-step consistency system: describe far more than feels necessary, lock the face first, then build everything else from that image as a reference. Every later image (full body, sheet, expressions, poses) is generated **with the approved face lock attached as a reference**, never from text alone.

## Shared style line (paste into every prompt)

> Character from an early-2010s 3D animated feature film: stylised CG with soft subsurface-scattered skin, slightly enlarged expressive eyes, gently simplified features, soft clean lighting. Warm, friendly, looking into the camera. Wholesome and everyday: not glamorous, no swimwear, no suggestive posing, natural minimal makeup.

**Source of the faces:** Joe's "cara + lila" banner (8 Dec 2026). Their faces, hair, freckles and jewellery come from it; the swimwear and the glamour pose do not (CLAUDE.md rules out glamour and suggestive content). Face crops are uploaded to Canva: Cara `MAHdKA_OOCs`, Lila `MAHdKAglUrA`.

## Cara (BUILD)

| | |
| --- | --- |
| Age | Mid-twenties (about 25) |
| Face shape | Soft heart shape, defined cheekbones, small rounded chin, a slightly strong straight jaw for her build |
| Skin | Fair, warm-neutral undertone; **lots of freckles** across nose and cheeks, a few on forehead; a faint flush on the cheeks; one small mole under the left eye |
| Eyes | **Green-hazel**, almond-shaped, lively |
| Brows | Thick, dark brown, straight with a gentle arch, slightly unruly |
| Nose | Straight, small rounded tip |
| Mouth | Medium lips, wide easy grin, slightly lopsided (right side higher), top teeth showing when she smiles |
| Hair | **Long dark brunette loose waves**, past the shoulders, centre part, a little undone |
| Jewellery | **Layered gold necklaces**: a short fine chain and a longer one with a **small gold cross**; small gold hoops |
| Clothes | **Mustard hoodie**, slightly oversized, cream drawstrings; dark straight jeans; worn white trainers |
| Prop | **Yellow tape measure**, clipped to the hoodie pocket or in her hand |
| Energy | Practical and dry. Says the thing out loud. "Does it work? Then it's beautiful." |

## Lila (NOTICE)

| | |
| --- | --- |
| Age | Mid-twenties (about 24) |
| Face shape | Oval, soft rounded cheeks, gentle tapered chin, softer jaw than Cara |
| Skin | Light, warm-peach undertone; **light freckles** dusted over the nose only; rosy cheeks |
| Eyes | **Grey-green**, round and slightly hooded, calm and observant; longer upper lashes |
| Brows | Medium thickness, honey-brown, softly arched, neat |
| Nose | Small, slightly upturned |
| Mouth | Fuller lower lip, a closed-mouth warm smile by default (she smiles more with her eyes) |
| Hair | **Long honey-blonde beachy waves**, past the shoulders, loose |
| Jewellery | **Minimal gold**: one fine chain with a tiny round pendant, small gold hoops |
| Clothes | **Blush-pink chunky knit jumper**, ribbed cuffs; cream wide-leg trousers; soft tan loafers |
| Prop | **Small notebook** with a cloth cover, pencil tucked in the spiral |
| Energy | Taste, detail, small luxuries. Pauses before she speaks. "It's not a candle, it's an atmosphere." |

## The build, in order

1. **Face lock** (style test): head to upper chest, square to camera, plain warm cream background, even soft light, no shadows across the face. One per character. **Joe approves before anything else.**
2. **Full body**: the approved face lock attached as a reference. Standing, relaxed, three-quarter turn towards camera, full outfit and prop, same background and light so the two read as one shoot.
3. **3-panel sheet**: both references attached. Full-body front view; full-body back view with the head visible; close-up face plate.
4. **9 expressions each** (from the sheet): neutral smile, big laugh, talking (mouth open), talking (mouth closed), unimpressed / dry, surprised, thinking, wince, proud.
5. **12 pose cut-outs each**, transparent background (Canva removes the background): standing talk, pointing, holding product up, measuring (Cara) / writing in notebook (Lila), arms folded, shrug, kneeling at floor level, leaning on doorframe, facepalm, thumbs up, looking at phone, waving.

## Flat 4B locations (same style)

- Shoot every room at a **3/4 angle so two walls are visible**.
- No dramatic light rays or sunbeams (they stick in every later shot). Soft, even, slightly tired light.
- No people, pets or random objects in the location plates; Biscuit and props are added separately.
- Rooms: hallway (front door 4B, damp patch, cold radiator), kitchen (one working drawer), living room (the window you shout at), bedroom corner.

## Before anything uses these

- Face holds across every image (compare against the face lock).
- Eyes to camera.
- Outfit, jewellery and props match the table above exactly.
- Labelled "AI-generated characters" wherever they appear.

## Generated so far

| Asset | File | Canva media ID (use as reference) | Status |
| --- | --- | --- | --- |
| Cara face lock v1 (2D) | `assets/cara/face-lock-v1.png` | MAHdKHdwff8 | Replaced by the 3D look |
| Lila face lock v1 (2D) | `assets/lila/face-lock-v1.png` | MAHdKLoN3DY | Replaced by the 3D look |
| Cara face lock, 3D subtle | `assets/cara/face-lock-3d-subtle.png` | MAHdKMITuUo | Option: too close to photo |
| Lila face lock, 3D subtle | `assets/lila/face-lock-3d-subtle.png` | MAHdKGq27Qg | Option: too close to photo |
| **Cara face lock, 3D** | `assets/cara/face-lock-3d.png` | MAHdKKhUjNI | **LOCKED** (8 Dec) |
| **Lila face lock, 3D** | `assets/lila/face-lock-3d.png` | MAHdKM7vLpA | **LOCKED** (8 Dec) |

## Prompts, ready to run (always attach the locked face lock as the reference image)

**Full body (Cara)**: attach `assets/cara/face-lock-3d.png`
> Full-body character reference of the exact character in the reference image: same face, same eyes, freckles, hair, earrings and necklaces, same early-2010s 3D animated feature film style (stylised CG, large expressive eyes, soft sculpted hair, smooth skin with soft subsurface glow). Head to toe, feet visible. Average height, slim-average build, natural stylised adult proportions. Slightly oversized mustard-yellow hoodie with cream drawstrings, dark straight-leg jeans, worn white trainers, yellow tape measure clipped to the hoodie pocket. Relaxed confident stance, three-quarter turn, looking into the camera with a warm lopsided grin. Plain warm cream background, even soft studio light matching the reference. Wholesome, friendly.

**Full body (Lila)**: attach `assets/lila/face-lock-3d.png`
> Full-body character reference of the exact character in the reference image: same face, same eyes, freckles, hair, earrings and necklace, same early-2010s 3D animated feature film style. Head to toe, feet visible. Average height, slim build, natural stylised adult proportions. Blush-pink chunky knit jumper with ribbed cuffs, cream wide-leg trousers, soft tan loafers, holding a small cloth-covered notebook with a pencil in the spiral. Calm relaxed stance, three-quarter turn, looking into the camera with a warm closed-mouth smile. Plain warm cream background, even soft studio light matching the reference. Wholesome, friendly.

**3-panel sheet (each)**: attach the face lock and the full body
> Character reference sheet of the exact character in the reference images, same 3D animated style, three panels side by side on a plain warm cream background with even light: (1) full-body front view, cropped at the neck so the head is not shown; (2) full-body back view with the head visible; (3) close-up face plate, square to camera. Identical outfit, hair and jewellery in every panel. No text.

**Flat 4B hallway (location plate)**: no reference needed
> Interior of a small, tired rented flat hallway in Manchester, early-2010s 3D animated feature film style, shot at a three-quarter angle so two walls are visible. A panelled front door with a brass "4B" plate, a visible gap under the door, sage striped wallpaper peeling at one corner, a damp patch near the ceiling, an old white column radiator, a narrow side table with an unlit candle, a worn red rug on wooden floorboards. Soft, even, slightly cool evening light. No sunbeams, no dramatic light rays, no people, no animals. Vertical 9:16.

### Made with vidIQ (8 Dec), from the locked faces

Locked faces in the vidIQ image library: Cara `5c105937-53fd-450d-87dd-fb2c86e88545`, Lila `33f7f058-2184-45dd-b640-aa690aa0739e`. Pass these as `referenceImages` for every new image of them. 12 vidIQ credits per image.

| Asset | File | Status |
| --- | --- | --- |
| Cara full body | `assets/cara/full-body-3d.jpg` | Waiting for Joe's OK |
| Lila full body | `assets/lila/full-body-3d.jpg` | Waiting for Joe's OK |
| Cara 3-panel sheet | `assets/cara/sheet-3d.jpg` | Waiting for Joe's OK |
| Lila 3-panel sheet | `assets/lila/sheet-3d.jpg` | Waiting for Joe's OK |
| Flat 4B hallway | `assets/world/hallway-3d.jpg` | Waiting for Joe's OK (a little more realistic than the characters) |
| Cara 9 expressions (grid) | `assets/cara/expressions-3d.jpg`, cut into `assets/cara/expressions/*.jpg` | Approved |
| Lila 9 expressions (grid) | `assets/lila/expressions-3d.jpg`, cut into `assets/lila/expressions/*.jpg` | Approved |
| Consistency test: kitchen, daylight | `assets/duo/test-kitchen.jpg` | Faces held |
| Consistency test: rainy street, night | `assets/duo/test-street.jpg` | Faces held |
| Consistency test: sofa with Biscuit | `assets/duo/test-sofa.jpg` | Faces held |
| Cara talking cut-out (transparent) | `assets/cara/talk-cutout.png`, glow removed in `talk-cutout-clean.png` (used in videos) | Approved |
| Lila talking cut-out (transparent) | `assets/lila/talk-cutout.png`, glow removed in `talk-cutout-clean.png` (used in videos) | Approved |

Expression files (same names for both): `neutral`, `laugh`, `talk-open`, `talk-closed`, `unimpressed`, `surprised`, `thinking`, `wince`, `proud`. `talk-open` and `talk-closed` are the mouth-swap pair.

Still to make: 12 pose cut-outs each (about 290 credits for both). Wait for the credit refill on 8 Jan 2027, or a top-up.
