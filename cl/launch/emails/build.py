"""Rebuild the 3 welcome emails in the brand look (green/cream/mustard, Inter-style).
Words live in the BODY dict below; run: python3 build.py. Writes email-N.html (Sender's body block)
and email-N.full.html (a whole page, for previews)."""
INK, PAPER, GREEN, MUSTARD, BLUSH, MUTED, LINE = "#15302a", "#fbf6ee", "#1f6b4f", "#f2c14e", "#f7dbe1", "#56605a", "#e6dfd2"
FONT = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
A = f'style="color:{GREEN};font-weight:700"'
SOC = (f'<a href="https://www.tiktok.com/@caraandlila" {A}>TikTok</a> · '
       f'<a href="https://www.instagram.com/caraandlila/" {A}>Instagram</a> · '
       f'<a href="https://www.youtube.com/@caraandlila" {A}>YouTube</a>')

def button(href, text):
    return (f'<p style="margin:22px 0"><a href="{href}" style="display:inline-block;background:{GREEN};color:#ffffff;'
            f'font-weight:700;text-decoration:none;padding:14px 26px;border-radius:99px">{text}</a></p>')

def who(name):
    bg = MUSTARD if name == "Cara" else BLUSH
    return (f'<span style="display:inline-block;background:{bg};color:{INK};font-size:11px;font-weight:800;letter-spacing:.08em;'
            f'text-transform:uppercase;padding:3px 9px;border-radius:99px">{name}</span>')

def note(name, text):
    return (f'<p style="background:{BLUSH if name=="Lila" else "#fbecc4"};border-radius:14px;padding:14px 16px">'
            f'{who(name)} {text}</p>')

BODY = {
1: f"""
<p>Hiya, it's Lila. You're in. First story, as promised.</p>
<p>The man famous for inventing Monopoly was called Charles Darrow. He <b>became a millionaire</b> from it.</p>
<p>He didn't get there first.</p>
<p>In 1904, a woman called <b>Lizzie Magie</b> patented a board game. You bought property. It had four railroads. It told you to go to jail. This was about thirty years before his.</p>
<p>And she'd made it to show how unfair landlords were. It had two sets of rules: one where everybody did well, and one where you crushed your friends. Guess which one people liked.</p>
<p>So people started making their own copies at home. In 1932, Darrow played one at a friend's house. Then he sold the game as his own.</p>
{note("Cara", "In November 1935, the boss of Parker Brothers went to see her himself and bought her patent. <b>$500. No royalties.</b> The next year, Monopoly sold more than 1.7 million sets.")}
<p>It took until the 1970s for her part to come out properly. A professor was selling a game called Anti-Monopoly, ended up in a legal fight over the name, and went digging.</p>
<p>So next time someone flips the board, you've got a story for them.</p>
<p><b>Quick one:</b> hit reply and tell us a brand you've always wondered about. We read every reply, and the best ones become stories.</p>
<p>Lila x</p>
""",
2: f"""
<p>Lila again. Today's is a family one, and it's petty.</p>
<p>Two brothers, Adi and Rudi Dassler, start making shoes in their mum's laundry room in a small German town. And they're good. In 1936, Jesse Owens wins <b>four Olympic golds</b> in their spikes.</p>
<p>Then it goes wrong. Both families live in the same house, and the wives don't get on. There's a story that one night in a bomb shelter, Adi said something rude about the planes overhead, and Rudi was sure he meant <i>him</i>.</p>
{note("Cara", "Nobody can prove the bomb shelter bit. Puma's own history just says &ldquo;tensions&rdquo;. They did split up in 1947, though. That part's on record.")}
<p>So Rudi starts Puma. And Adi takes his nickname, <b>Adi</b>, and the start of his surname, <b>Das</b>. Yep.</p>
<p>They set up on <b>opposite sides of the river</b>. The whole town picked a side. It got called the town of bent necks, because people looked at your shoes before they'd talk to you.</p>
<p>And while they were busy hating each other? Nike turned up.</p>
<p>The brothers are buried in the same cemetery. At opposite ends.</p>
{note("Cara", "One thing we won't leave out: both brothers joined the Nazi party in 1933. It makes Jesse Owens winning in their shoes even stranger.")}
<p>We tell stories like this in about a minute, too: {SOC}</p>
<p>Adidas or Puma? Hit reply. We've already fallen out about it.</p>
<p>Lila x</p>
""",
3: f"""
<p>It's Cara. Lila's had two goes, so it's my turn. Mine's got court papers.</p>
<p>You've heard of Fyre Festival. Luxury party in the Bahamas, 2017, went very badly. The man behind it was Billy McFarland, and investors lost <b>more than $24 million</b>.</p>
<p>His company also had an app for booking celebrities. He told investors it had made over 2,500 bookings <b>in one month</b>. The real number was about 60. <b>In a year.</b></p>
<p>So he gets arrested, and he's let out while he waits for court. You'd keep your head down, wouldn't you?</p>
<p>He started selling tickets. The Met Gala. Coachella. Dinner with LeBron James. <b>None of the tickets existed.</b> And some of the people he sold them to were the same people who'd bought tickets to Fyre.</p>
{note("Lila", "THE SAME PEOPLE.")}
<p>He pleaded guilty. In October 2018 he got six years in prison.</p>
<div style="background:{INK};color:{PAPER};border-radius:18px;padding:20px 22px;margin:22px 0">
<p style="margin:0 0 6px;color:{MUSTARD};font-weight:800;font-size:18px">From now on: one a week</p>
<p style="margin:0">One true story about a famous brand, a rich family or a big fraud. We check it, we tell you where it comes from, and it's short.</p>
</div>
<p>If it's not your thing, the unsubscribe link is at the bottom. No hard feelings.</p>
<p>Cara</p>
""",
}

def src(url, name): return f'<a href="{url}" style="color:{MUTED}">{name}</a>'
AI = "We're AI-generated characters. The stories are true. Checked 27 December 2026. "
FOOT = {
1: AI + "Sources: " + src("https://www.bl.uk/stories/blogs/posts/lizzie-magie-and-the-history-of-monopoly", "British Library") + " and " + src("https://www.womenshistory.org/stories/articles/monopolys-lost-female-inventor", "National Women's History Museum") + ".",
2: AI + "Sources: " + src("https://www.puma-catchup.com/corporate/pumas-founding-story/", "Puma") + ", " + src("https://company.adidas.com/en/about/history", "Adidas") + " and " + src("https://fortune.com/2013/03/22/the-hatred-and-bitterness-behind-two-of-the-worlds-most-popular-brands/", "Fortune") + ".",
3: AI + "Source: " + src("https://www.justice.gov/usao-sdny/pr/william-mcfarland-sentenced-6-years-prison-manhattan-federal-court-engaging-multiple", "US Justice Department") + ".",
}

for n, body in BODY.items():
    inner = (f'<div style="font-family:{FONT};font-size:16px;line-height:1.6;color:{INK};max-width:560px;margin:0 auto;padding:24px">'
             f'<p style="margin:0 0 22px;font-size:22px;font-weight:800;letter-spacing:-.5px">cara<span style="color:{GREEN}">&amp;</span>lila</p>'
             f'{body.strip()}'
             f'<p style="font-size:13px;color:{MUTED};border-top:1px solid {LINE};padding-top:12px;margin-top:28px">{FOOT[n]}</p>'
             f'</div>')
    open(f"email-{n}.html", "w").write(inner + "\n")
    full = ('<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml"><head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />'
            '<meta name="viewport" content="width=device-width,initial-scale=1" /><title></title></head>\n'
            f'<body style="margin:0;background:{PAPER}">\n{inner}\n'
            f'<p style="text-align:center;font-family:{FONT};font-size:12px;color:{MUTED};padding:0 24px 24px">'
            f'<a href="{{$unsubscribe_link}}" style="color:{MUTED}">Unsubscribe</a></p>\n</body></html>')
    open(f"email-{n}.full.html", "w").write(full)
print("built 3 emails")
