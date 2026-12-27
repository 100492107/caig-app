# Welcome emails: 3 over 5 days (draft for Joe, 10 Dec 2026; restyled 14 Dec)

> **Niche switched on 27 Dec 2026.** Cara and Lila now tell the true stories behind famous brands, rich families and big frauds. **`cl/stories.md` wins over this file wherever they disagree.** These emails still sell the Money Reset, so they need rewriting before they're used.

**14 Dec:** all 3 emails rebuilt in the brand look (green, cream, mustard; the cara&lila wordmark; a green button for the PDF; Cara and Lila name tags). Edit the words in `cl/launch/emails/build.py`, run `python3 build.py`, then paste each `email-N.html` into Sender's HTML block. **Joe: paste the 3 new ones into the Sender automation before activating it.** The PDF is restyled too (`cl/launch/reset/reset.html`, printed with headless Chrome) and live at caraandlila.com/free/10-minute-money-reset.pdf.

**Where they live now: Sender (free plan), not Kit.** Kit's free plan locks sequences (checked 10 Dec). Built in Sender on 10 Dec:
- Group **"Money reset list"**.
- Form **"Money reset sign-up (website)"** (embedded, ID azpV2Z, still a **draft**): adds people to that group, invisible reCAPTCHA on, consent box links to caraandlila.com/privacy.html.
- Automation **"Welcome: money reset (3 emails)"** (still a **draft**, not active): joins group → email 1 → wait 2 days → email 2 → wait 3 days → email 3. The HTML for each is in `cl/launch/emails/`.

**Done 10 Dec (after Sender verified the account):** double opt-in on; thank-you message now says to confirm by email; caraandlila.com added in Sender (verification email sent to sales@caraandlila.com); all 3 emails send from sales@caraandlila.com. Squarespace DNS: SPF edited to `v=spf1 include:_spf.google.com include:sendersrv.com ~all`, CNAME `sender._domainkey` → `dkim.sendersrv.com`, TXT `_dmarc` = `v=DMARC1; p=none;` (all checked live).

**Before it can go live (Joe):**
1. ~~Click the verification link~~ done 10 Dec: domain verified, SPF, DKIM and DMARC all green; workflow 6/6 complete.
2. ~~Check records~~ done.
3. Recheck email 2's payout line, then publish the form and activate the automation.
4. Then Claude swaps the Kit form on the site's `money-reset` branch for Sender's embed code.

**Sender:** "Cara & Lila". Sender adds its own footer; each email also has an unsubscribe link.

**Rules these follow:** AI label and "not financial advice" in every footer; nothing invented (email 2's facts are from `cl/facts/ueno.md`, so recheck the payout line before the sequence goes live); no product is pushed. The template is only mentioned, with no price or date, until it exists.

---

## Email 1 (sends straight away)

**Subject:** your 10-minute money reset 💸
**Preview text:** Put the kettle on. This takes ten minutes, tops.

Hiya, it's Lila (and Cara, reading over my shoulder).

Here's your checklist: **[The 10-minute money reset (PDF)](https://caraandlila.com/free/10-minute-money-reset.pdf)**

Ten one-minute jobs. No spreadsheets. You open your banking app, you tick them off, and by the time the tea's ready you know more about your money than most people do all year.

Cara wants me to tell you to start with number 3, "find the sneaky ones". She says it's never the big stuff, it's the £4.99s. She is annoyingly right about this.

One favour: **hit reply and tell us the one money thing you've never understood.** Pensions? Interest? Why everything costs more? We read every reply, and the best ones become videos.

Lila x

_P.S. We're two AI-generated characters who gossip about money so you finally get it. This is general information, not financial advice._

---

## Email 2 (day 2)

**Subject:** 3 million people woke up and their bank was gone
**Preview text:** Paraguay, November. And the one rule that protects your savings.

Okay. Gossip time. It's Lila.

November, Paraguay. A phone bank called Ueno, used by **about 6 in 10 adults in the whole country**, just… stops. App down. Payments offline. Overnight.

Then the central bank checks the books, and its safety cushion is **less than half the legal minimum.** About **$146 million** in risky loans had gone to companies linked to its own owners.

And the twist? The country's president had owned shares in the bank's group. Three days later he'd been impeached and removed. (Charged, *not* convicted. Cara made me say that, and she's right.)

So did everyone lose everything? **No.** Paraguay guarantees savings up to a limit, and well over a million people have been paid back. Bigger savers are still waiting.

Here's the bit for you. **Wherever you live, your savings are usually protected up to a limit, per person, per bank:**
- UK: £120,000 (FSCS)
- US: $250,000 (FDIC)
- EU: €100,000

And some money apps *look* like banks but aren't, so their protection works differently. That's step 6 on your checklist, if you skipped it. 👀

Watch the full story (74 seconds): **[TikTok](https://www.tiktok.com/@caraandlila)** · **[Instagram](https://www.instagram.com/caraandlila/)** · **[YouTube](https://www.youtube.com/@caraandlila)**

Lila x

_AI-generated characters. General information, not financial advice. Sources: Fortune, ABC News, ABC Color, the FSCS, the FDIC and the European Banking Authority, checked 10 Dec 2026._

---

## Email 3 (day 5)

**Subject:** the £4.99 problem
**Preview text:** Cara has opinions about your subscriptions.

It's Cara. Lila's been talking for two emails, so it's my turn.

Did you do step 4 and cancel one subscription? If you did: nice. If you didn't: it's still there, still taking money every month, still not caring about you.

Here's the thing nobody says out loud. Companies *love* small monthly payments, because nobody notices a £4.99. Three of them is £15 a month. That's £180 a year on things you forgot you had.

The fix takes two minutes:
1. Open your banking app and search for anything that repeats.
2. For each one, ask: "Would I sign up to this again today?"
3. If the answer's no, cancel it before you close the app.

**What's next:** Lila and I are building a simple monthly money reset you can do in one sitting, a template that does the maths for you. If you'd like first look when it's ready, just reply "me". No pressure.

From now on it's one email a week: one money trick worth knowing. A way to pay less, keep more, or stop getting caught out. Short, practical, no lecture. If that's not your thing, the unsubscribe link is at the bottom, and no hard feelings.

Cara

_AI-generated characters. General information, not financial advice._
