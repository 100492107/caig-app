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
<p>Hiya, it's Lila (and Cara, reading over my shoulder).</p>
<p>Here's your checklist. Ten one-minute jobs. No spreadsheets. You open your banking app, you tick them off, and by the time the tea's ready you know more about your money than most people do all year.</p>
{button("https://www.caraandlila.com/free/10-minute-money-reset.pdf", "Get the 10-minute money reset (PDF)")}
{note("Cara", "Start with number 3, &ldquo;find the sneaky ones&rdquo;. It's never the big stuff. It's the £4.99s.")}
<p>She is annoyingly right about this.</p>
<p>One favour: <b>hit reply and tell us the one money thing you've never understood.</b> Pensions? Interest? Why everything costs more? We read every reply, and the best ones become videos.</p>
<p>Lila x</p>
""",
2: f"""
<p>Okay. Gossip time. It's Lila.</p>
<p>November, Paraguay. A phone bank called Ueno, used by <b>about 6 in 10 adults in the whole country</b>, just… stops. App down. Payments offline. Overnight.</p>
<p>Then the central bank checks the books, and its safety cushion is <b>less than half the legal minimum.</b> About <b>$146 million</b> in risky loans had gone to companies linked to its own owners.</p>
<p>And the twist? The country's president had owned shares in the bank's group. Three days later he'd been impeached and removed.</p>
{note("Cara", "Charged, <i>not</i> convicted. Say it properly.")}
<p>So did everyone lose everything? <b>No.</b> Paraguay guarantees savings up to a limit, and well over a million people have been paid back. Bigger savers are still waiting.</p>
<p>Here's the bit for you. <b>Wherever you live, your savings are usually protected up to a limit, per person, per bank:</b></p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:0 0 16px">
<tr><td style="padding:8px 0;border-bottom:1px solid {LINE}">UK (FSCS)</td><td style="padding:8px 0;border-bottom:1px solid {LINE};text-align:right;font-weight:800">£120,000</td></tr>
<tr><td style="padding:8px 0;border-bottom:1px solid {LINE}">US (FDIC)</td><td style="padding:8px 0;border-bottom:1px solid {LINE};text-align:right;font-weight:800">$250,000</td></tr>
<tr><td style="padding:8px 0;border-bottom:1px solid {LINE}">EU</td><td style="padding:8px 0;border-bottom:1px solid {LINE};text-align:right;font-weight:800">€100,000</td></tr>
</table>
<p>And some money apps <i>look</i> like banks but aren't, so their protection works differently. That's step 6 on your checklist, if you skipped it. 👀</p>
<p>We tell a story like this most days: {SOC}</p>
<p>Lila x</p>
""",
3: f"""
<p>It's Cara. Lila's been talking for two emails, so it's my turn.</p>
<p>Did you do step 4 and cancel one subscription? If you did: nice. If you didn't: it's still there, still taking money every month, still not caring about you.</p>
<p>Here's the thing nobody says out loud. Companies <i>love</i> small monthly payments, because nobody notices a £4.99. Three of them is about £15 a month. That's about £180 a year on things you forgot you had.</p>
<p><b>The fix takes two minutes:</b></p>
<ol style="padding-left:22px;margin:0 0 16px"><li style="margin-bottom:6px">Open your banking app and search for anything that repeats.</li><li style="margin-bottom:6px">For each one, ask: &ldquo;Would I sign up to this again today?&rdquo;</li><li>If the answer's no, cancel it before you close the app.</li></ol>
<div style="background:{INK};color:{PAPER};border-radius:18px;padding:20px 22px;margin:22px 0">
<p style="margin:0 0 6px;color:{MUSTARD};font-weight:800;font-size:18px">What's next</p>
<p style="margin:0">Lila and I are building a simple monthly money reset you can do in one sitting: a template that does the maths for you. <b>Reply &ldquo;me&rdquo;</b> and you'll get first look, before anyone else.</p>
</div>
<p>From now on it's one email a week: one money trick worth knowing. A way to pay less, keep more, or stop getting caught out. Short, practical, no lecture. If that's not your thing, the unsubscribe link is at the bottom, and no hard feelings.</p>
<p>Cara</p>
""",
}

FOOT = {
1: "We're two AI-generated characters who gossip about money so you finally get it. This is general information, not financial advice.",
2: "AI-generated characters. General information, not financial advice. Sources: Fortune, ABC News, ABC Color, the FSCS, the FDIC and the European Banking Authority. Protection limits checked 14 Dec 2026.",
3: "AI-generated characters. General information, not financial advice.",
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
