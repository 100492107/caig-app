# Builds the profile picture and banners from the two Flow stills in candidates/.
# Run: ../../../.venv-caption/bin/python make.py   (from cl/assets/brand)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

HERE = os.path.dirname(os.path.abspath(__file__))
HEAD = os.path.expanduser('~/Business/caraandlila/assets/montserrat-800.ttf')
SMALL = '/System/Library/Fonts/Avenir Next.ttc'
MUSTARD, BLUSH, PAPER = (242, 183, 5), (246, 190, 196), (255, 248, 236)

face = Image.open(os.path.join(HERE, 'candidates/flow3.jpg')).convert('RGB')
wide = Image.open(os.path.join(HERE, 'candidates/flow0.jpg')).convert('RGB')

# Profile picture: faces centred so the circle crop keeps both.
pp = face.crop((100, 0, 940, 840)).resize((1080, 1080), Image.LANCZOS)
pp.save(os.path.join(HERE, 'profile-1080.jpg'), quality=92)
# Preview with the circle mask, to check the crop.
m = Image.new('L', pp.size, 0); ImageDraw.Draw(m).ellipse((0, 0, 1080, 1080), fill=255)
prev = Image.new('RGB', pp.size, (20, 20, 20)); prev.paste(pp, mask=m); prev.save(os.path.join(HERE, 'candidates/profile-circle-check.jpg'), quality=85)


def font(path, size, index=0):
    return ImageFont.truetype(path, size, index=index)


def text_block(img, x, y, width, scale=1.0):
    """Headline + label, left-aligned, at (x, y). Returns the bottom y."""
    d = ImageDraw.Draw(img)
    h = font(HEAD, int(84 * scale))
    lines = ['Two broke besties', 'gossiping about money']
    for i, line in enumerate(lines):
        col = PAPER if i == 0 else MUSTARD
        d.text((x, y), line, font=h, fill=col, stroke_width=int(3 * scale), stroke_fill=(30, 18, 8))
        y += int(98 * scale)
    y += int(14 * scale)
    s = font(SMALL, int(34 * scale), 1)
    d.text((x, y), 'so you finally get it.  @caraandlila', font=s, fill=PAPER)
    y += int(50 * scale)
    s2 = font(SMALL, int(26 * scale), 0)
    d.text((x, y), 'AI-generated characters · Not financial advice', font=s2, fill=BLUSH)
    return y + int(40 * scale)


def darken_left(img, until):
    """Soft dark fade over the left part so the text reads."""
    w, h = img.size
    grad = Image.new('L', (w, 1))
    for xx in range(w):
        a = 170 if xx < until * 0.6 else max(0, int(170 * (1 - (xx - until * 0.6) / (until * 0.5))))
        grad.putpixel((xx, 0), a)
    overlay = Image.new('RGB', img.size, (12, 8, 4))
    return Image.composite(overlay, img, grad.resize(img.size))


def fill(src, w, h, focus_y=0.42):
    """Scale src to cover w x h, cropping around a vertical focus point."""
    s = max(w / src.width, h / src.height)
    r = src.resize((round(src.width * s), round(src.height * s)), Image.LANCZOS)
    top = int(min(max(0, r.height * focus_y - h / 2), r.height - h))
    left = r.width - w  # keep the girls on the right edge
    return r.crop((left, top, left + w, top + h))


# X header 1500x500. X puts the profile picture over the bottom-left, so the text sits up and in.
x = darken_left(fill(wide, 1500, 500, 0.40), 900)
text_block(x, 230, 70, 700, 0.62)
x.save(os.path.join(HERE, 'banner-x-1500x500.jpg'), quality=90)

# Facebook cover 1640x624 (phones crop the sides, so keep text inside the middle).
f = darken_left(fill(wide, 1640, 624, 0.40), 1000)
text_block(f, 250, 160, 800, 0.68)
f.save(os.path.join(HERE, 'banner-facebook-1640x624.jpg'), quality=90)

# YouTube 2560x1440. Everything important stays inside the centre 1546x423 safe area (phones see only that).
band = darken_left(fill(wide, 1546, 423, 0.40), 930)
yt = band.resize((2560, 1440), Image.LANCZOS).filter(ImageFilter.GaussianBlur(30))
yt = Image.blend(yt, Image.new('RGB', yt.size, (12, 8, 4)), 0.55)
text_block(band, 150, 70, 700, 0.56)
yt.paste(band, ((2560 - 1546) // 2, (1440 - 423) // 2))
yt.save(os.path.join(HERE, 'banner-youtube-2560x1440.jpg'), quality=90)
print('done')
