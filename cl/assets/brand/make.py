# Builds the profile picture, the social banners and the website share picture (12 Dec 2026):
# forest green, mustard, blush and cream; Inter Black headlines, like caraandlila.com.
# Run from cl/assets/brand:  ../../../.venv-caption/bin/python make.py
from PIL import Image, ImageDraw, ImageFont
import os

HERE = os.path.dirname(os.path.abspath(__file__))
CL = os.path.abspath(os.path.join(HERE, '..', '..'))
FONTS = os.path.join(CL, 'assets', 'fonts')
SERIF = os.path.join(FONTS, 'DMSerifDisplay-Regular.ttf')
SERIF_I = os.path.join(FONTS, 'DMSerifDisplay-Italic.ttf')
BLACK = os.path.join(FONTS, 'Inter-Black.ttf')
BOLD = os.path.join(FONTS, 'Inter-ExtraBold.ttf')
# 'Their wardrobe' palette (12 Dec): forest green, Cara's mustard, Lila's blush, cream.
INK, MUSTARD, BLUSH, CREAM, SAGE = (21, 48, 42), (242, 193, 78), (247, 219, 225), (251, 246, 238), (163, 181, 172)

DUO = Image.open(os.path.join(CL, 'assets/library/both-lean-in-b.jpg')).convert('RGB')  # 768x1376


def f(path, size):
    return ImageFont.truetype(path, size)


def cover(src, w, h, fx=0.5, fy=0.5):
    """Scale src to cover w x h, cropping around a focus point (0..1)."""
    s = max(w / src.width, h / src.height)
    r = src.resize((round(src.width * s), round(src.height * s)), Image.LANCZOS)
    left = int(min(max(0, r.width * fx - w / 2), r.width - w))
    top = int(min(max(0, r.height * fy - h / 2), r.height - h))
    return r.crop((left, top, left + w, top + h))


# ---------- profile picture: both faces, mustard ring (platforms crop it to a circle) ----------
pp = cover(DUO.crop((0, 260, 768, 1028)), 1080, 1080)
d = ImageDraw.Draw(pp)
d.ellipse((14, 14, 1066, 1066), outline=MUSTARD, width=28)
pp.save(os.path.join(HERE, 'profile-1080.jpg'), quality=92)
m = Image.new('L', pp.size, 0); ImageDraw.Draw(m).ellipse((0, 0, 1080, 1080), fill=255)
prev = Image.new('RGB', pp.size, (240, 240, 240)); prev.paste(pp, mask=m)
prev.save(os.path.join(HERE, 'candidates/profile-circle-check.jpg'), quality=85)


def headline(img, x, y, scale):
    """Blush tag, the site's headline in Inter Black with 'explained' in mustard, then the labels. Returns bottom y."""
    d = ImageDraw.Draw(img)
    tag = f(BOLD, int(24 * scale))
    label = 'MONEY, EXPLAINED LIKE GOSSIP'
    tw = d.textlength(label, font=tag)
    pad = int(14 * scale); th = int(24 * scale) + pad * 2
    d.rounded_rectangle((x, y, x + tw + pad * 2.4, y + th), radius=th // 2, fill=BLUSH)
    d.text((x + pad * 1.2, y + pad - 2), label, font=tag, fill=INK)
    y += th + int(24 * scale)
    big = f(BLACK, int(88 * scale))
    d.text((x, y), "You\u2019re not bad", font=big, fill=CREAM)
    y += int(96 * scale)
    d.text((x, y), "with money.", font=big, fill=CREAM)
    y += int(96 * scale)
    d.text((x, y), 'Nobody ', font=big, fill=CREAM)
    w1 = d.textlength('Nobody ', font=big)
    d.text((x + w1, y), 'explained', font=big, fill=MUSTARD)
    d.text((x + w1 + d.textlength('explained', font=big), y), ' it.', font=big, fill=CREAM)
    y += int(122 * scale)
    small = f(BOLD, int(30 * scale))
    d.text((x, y), "We\u2019re Cara and Lila. No lecture, no shame.", font=small, fill=CREAM)
    y += int(46 * scale)
    tiny = f(BOLD, int(22 * scale))
    d.text((x, y), '@CARAANDLILA  \u00b7  AI-GENERATED CHARACTERS  \u00b7  NOT FINANCIAL ADVICE', font=tiny, fill=SAGE)
    return y + int(30 * scale)


def framed(img, box, scale):
    """The duo picture with rounded corners and a mustard offset block behind it."""
    x0, y0, x1, y1 = box
    sh = int(18 * scale); r = int(40 * scale)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((x0 + sh, y0 + sh, x1 + sh, y1 + sh), radius=r, fill=MUSTARD)
    pic = cover(DUO, x1 - x0, y1 - y0, 0.5, 0.42)
    m = Image.new('L', pic.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, pic.width - 1, pic.height - 1), radius=r, fill=255)
    img.paste(pic, (x0, y0), m)


def banner(w, h, text_xy, pic_box, scale):
    img = Image.new('RGB', (w, h), INK)
    framed(img, pic_box, scale)
    headline(img, *text_xy, scale)
    return img


# X header 1500x500. X puts the profile picture over the bottom-left, so the text sits up and in.
banner(1500, 500, (90, 46), (1040, 40, 1400, 440), 0.78).save(os.path.join(HERE, 'banner-x-1500x500.jpg'), quality=92)

# Facebook cover 1640x624 (phones crop the sides, so keep it inside the middle).
banner(1640, 624, (190, 96), (1080, 56, 1460, 548), 0.86).save(os.path.join(HERE, 'banner-facebook-1640x624.jpg'), quality=92)

# YouTube 2560x1440: everything important inside the centre 1546x423 safe area (phones see only that).
yt = Image.new('RGB', (2560, 1440), INK)
sx, sy = (2560 - 1546) // 2, (1440 - 423) // 2
framed(yt, (sx + 1170, sy + 20, sx + 1500, sy + 403), 0.8)
headline(yt, sx + 40, sy + 22, 0.74)
yt.save(os.path.join(HERE, 'banner-youtube-2560x1440.jpg'), quality=92)
# Website share picture 1200x630 (what shows when the link is posted).
og = Image.new('RGB', (1200, 630), INK)
framed(og, (790, 60, 1130, 556), 0.8)
headline(og, 64, 92, 0.7)
og.save(os.path.join(CL, '..', '..', 'caraandlila', 'assets', 'site', 'og-money.jpg'), quality=90)
print('done')
