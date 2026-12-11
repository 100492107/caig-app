# Builds the profile picture and the social banners in the gossip-magazine brand (11 Dec 2026):
# hot pink, black, white; DM Serif Display headlines, Inter labels.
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
PINK, INK, WHITE, RED, GREY = (255, 46, 136), (11, 11, 11), (255, 255, 255), (255, 59, 48), (170, 170, 170)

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


# ---------- profile picture: both faces, pink ring (platforms crop it to a circle) ----------
pp = cover(DUO.crop((0, 260, 768, 1028)), 1080, 1080)
d = ImageDraw.Draw(pp)
d.ellipse((14, 14, 1066, 1066), outline=PINK, width=28)
pp.save(os.path.join(HERE, 'profile-1080.jpg'), quality=92)
m = Image.new('L', pp.size, 0); ImageDraw.Draw(m).ellipse((0, 0, 1080, 1080), fill=255)
prev = Image.new('RGB', pp.size, (240, 240, 240)); prev.paste(pp, mask=m)
prev.save(os.path.join(HERE, 'candidates/profile-circle-check.jpg'), quality=85)


def headline(img, x, y, scale):
    """Red tag, two-line serif headline with 'money.' in pink italics, handle and labels. Returns bottom y."""
    d = ImageDraw.Draw(img)
    tag = f(BLACK, int(26 * scale))
    label = 'EXCLUSIVE'
    tw = d.textlength(label, font=tag)
    pad = int(12 * scale)
    d.rectangle((x, y, x + tw + pad * 2, y + int(26 * scale) + pad * 2 - 4), fill=RED)
    d.text((x + pad, y + pad - 3), label, font=tag, fill=WHITE)
    y += int(26 * scale) + pad * 2 + int(22 * scale)
    big = f(SERIF, int(96 * scale)); bigi = f(SERIF_I, int(96 * scale))
    d.text((x, y), 'Two broke besties', font=big, fill=WHITE)
    y += int(104 * scale)
    d.text((x, y), 'gossiping about ', font=big, fill=WHITE)
    d.text((x + d.textlength('gossiping about ', font=big), y), 'money.', font=bigi, fill=PINK)
    y += int(126 * scale)
    small = f(BOLD, int(30 * scale))
    d.text((x, y), 'The money stories nobody tells you.', font=small, fill=WHITE)
    y += int(46 * scale)
    tiny = f(BOLD, int(22 * scale))
    d.text((x, y), '@CARAANDLILA  ·  AI-GENERATED CHARACTERS  ·  NOT FINANCIAL ADVICE', font=tiny, fill=GREY)
    return y + int(30 * scale)


def framed(img, box, scale):
    """The duo picture in a white frame with a pink offset shadow, like a magazine cover inset."""
    x0, y0, x1, y1 = box
    sh = int(16 * scale); bw = int(8 * scale)
    d = ImageDraw.Draw(img)
    d.rectangle((x0 + sh, y0 + sh, x1 + sh, y1 + sh), fill=PINK)
    d.rectangle((x0, y0, x1, y1), fill=WHITE)
    pic = cover(DUO, x1 - x0 - 2 * bw, y1 - y0 - 2 * bw, 0.5, 0.42)
    img.paste(pic, (x0 + bw, y0 + bw))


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
print('done')
