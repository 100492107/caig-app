"""Profile picture, banners, share picture and Instagram highlight covers in "the receipts" look (27 Dec 2026):
wine red, receipt white, Lila's pink, Inter. Drawn as web pages and photographed with Chrome.
Run from anywhere: python3 cl/assets/brand/make.py"""
import os, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); CL = os.path.abspath(HERE + '/../..'); SITE = os.path.abspath(CL + '/../../caraandlila')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
LIB = f'file://{CL}/assets/library'
WINE, INK, PINK, PAPER = '#7a1226', '#2a0a11', '#f8c9d2', '#fffdf9'
CSS = f'''<!doctype html><meta charset=utf-8><style>@font-face{{font-family:I;src:url(file://{SITE}/assets/fonts/inter-var.woff2);font-weight:100 900}}
*{{box-sizing:border-box;margin:0}}body{{background:{WINE};color:#fff;font-family:I;position:relative;overflow:hidden}}
h1{{font-weight:850;letter-spacing:-.05em;line-height:.94}}.a{{position:absolute}}.p{{background-size:cover;border-radius:6px}}
.r{{background:{PAPER};color:{INK};padding:1em 1.1em 1.6em;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/.9em 100%}}
.r b.t{{display:block;font-size:1.45em;font-weight:800;letter-spacing:-.04em;margin-bottom:.25em}}.r div{{display:flex;justify-content:space-between;gap:.8em;padding:.42em 0;border-bottom:.12em dashed #dccfc9}}.r span{{color:#6f5258}}.r b{{font-weight:800}}</style>'''
REC = '<b class=t>Who made Monopoly?</b><div><span>Sets sold, 1936</span><b>1,751,000</b></div><div><span>Paid to Lizzie Magie</span><b>$500</b></div><div><span>Royalties</span><b>None</b></div>'

def shoot(out, w, h, body):
    with tempfile.TemporaryDirectory() as t:
        open(t + '/p.html', 'w').write(CSS + f'<style>body{{width:{w}px;height:{h}px}}</style>' + body)
        subprocess.run([CHROME, '--headless', '--disable-gpu', f'--user-data-dir={t}/c', '--allow-file-access-from-files', '--hide-scrollbars',
                        f'--window-size={w},{h}', f'--screenshot={t}/o.png', f'file://{t}/p.html'], stderr=subprocess.DEVNULL, check=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', t + '/o.png', '-q:v', '2', out], check=True)
    print(os.path.basename(out))

def banner(x, y, k, px, py, pw, ph):
    """Headline at x,y (k = headline size), picture at px,py with the receipt over its lower left."""
    return (f'<div class=a style="left:{x}px;top:{y}px;width:{k*8.6}px"><h1 style="font-size:{k}px">The stories famous brands don’t advertise.</h1>'
            f'<p style="font-size:{k*.33}px;font-weight:650;margin-top:{k*.4}px;color:{PINK}">Lila has the scandal. Cara has the receipts.</p>'
            f'<p style="font-size:{k*.23}px;margin-top:{k*.2}px;color:#f0bcc5">AI-generated characters. True stories.</p></div>'
            f'<div class="a p" style="left:{px}px;top:{py}px;width:{pw}px;height:{ph}px;background-image:url({LIB}/both-receipt-a.jpg);background-position:50% 17%"></div>'
            f'<div class="a r" style="left:{px-pw*.42}px;top:{py+ph*.5}px;width:{pw*.74}px;font-size:{pw*.041}px;transform:rotate(-2deg)">{REC}</div>')

if __name__ == '__main__':
    pp = f'<div class=a style="inset:0;background:{WINE}"></div><div class=a style="inset:46px;border-radius:50%;background:url({LIB}/both-lean-in-b.jpg) 50% 57%/152%"></div>'
    shoot(HERE + '/profile-1080.jpg', 1080, 1080, pp)
    shoot(HERE + '/banner-x-1500x500.jpg', 1500, 500, banner(90, 62, 70, 1080, 40, 340, 420))
    shoot(HERE + '/banner-facebook-1640x624.jpg', 1640, 624, banner(190, 118, 78, 1120, 60, 360, 500))
    # YouTube: phones only show the middle 1546x423, so everything sits inside it.
    shoot(HERE + '/banner-youtube-2560x1440.jpg', 2560, 1440, banner(547, 548, 68, 1700, 520, 330, 400))
    shoot(SITE + '/assets/site/og-stories.jpg', 1200, 630, banner(64, 130, 72, 800, 64, 340, 500))
    for n, t in enumerate(['Fakes', 'Feuds', 'Secrets', 'Wild money', 'Who made it'], 1):
        shoot(f'{HERE}/highlight-{n}-{t.lower().replace(" ", "-")}.jpg', 1080, 1920,
              f'<div class="a r" style="left:300px;top:760px;width:480px;font-size:40px;text-align:center;transform:rotate(-3deg)"><b class=t style="font-size:{104 if len(t)<8 else 76}px;margin:.5em 0">{t}</b></div>')
