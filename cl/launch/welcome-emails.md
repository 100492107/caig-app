# Welcome emails: 3 over 5 days (rewritten 27 Dec 2026 for the true stories)

Each one is a whole true story. Edit the words in `cl/launch/emails/build.py`, run `python3 build.py`, then paste each `email-N.html` into Sender's HTML block. Facts: `cl/facts/monopoly-lizzie.md`, `adidas-puma.md` and `fyre-twice.md`.

**To change in Sender (needs Joe signed in):** the 3 emails, subjects and preview texts below; the form's button to "Send me a story a week" and any wording about the checklist; the thank-you and confirm messages if they mention the money reset.

**The website goes live at the same time,** so nobody is promised a story and sent a checklist.

**Where they live now: Sender (free plan), not Kit.** Kit's free plan locks sequences (checked 10 Dec). Built in Sender on 10 Dec:
- Group **"Money reset list"**.
- Form **"Money reset sign-up (website)"** (embedded, ID azpV2Z, still a **draft**): adds people to that group, invisible reCAPTCHA on, consent box links to caraandlila.com/privacy.html.
- Automation **"Welcome: money reset (3 emails)"** (still a **draft**, not active): joins group → email 1 → wait 2 days → email 2 → wait 3 days → email 3. The HTML for each is in `cl/launch/emails/`.

**Done 10 Dec (after Sender verified the account):** double opt-in on; thank-you message now says to confirm by email; caraandlila.com added in Sender (verification email sent to sales@caraandlila.com); all 3 emails send from sales@caraandlila.com. Squarespace DNS: SPF edited to `v=spf1 include:_spf.google.com include:sendersrv.com ~all`, CNAME `sender._domainkey` → `dkim.sendersrv.com`, TXT `_dmarc` = `v=DMARC1; p=none;` (all checked live).

---

## Email 1 (straight away)

**Subject:** the woman who got $500 for Monopoly
**Preview text:** He became a millionaire. She got there first.

Hiya, it's Lila. You're in. First story, as promised.

The man famous for inventing Monopoly was called Charles Darrow. He **became a millionaire** from it.

He didn't get there first.

In 1904, a woman called **Lizzie Magie** patented a board game. You bought property. It had four railroads. It told you to go to jail. This was about thirty years before his.

And she'd made it to show how unfair landlords were. It had two sets of rules: one where everybody did well, and one where you crushed your friends. Guess which one people liked.

So people started making their own copies at home. In 1932, Darrow played one at a friend's house. Then he sold the game as his own.

**Cara:** In November 1935, the boss of Parker Brothers went to see her himself and bought her patent. **$500. No royalties.** The next year, Monopoly sold more than 1.7 million sets.

It took until the 1970s for her part to come out properly. A professor was selling a game called Anti-Monopoly, ended up in a legal fight over the name, and went digging.

So next time someone flips the board, you've got a story for them.

**Quick one:** hit reply and tell us a brand you've always wondered about. We read every reply, and the best ones become stories.

Lila x

We're AI-generated characters. The stories are true. Checked 27 December 2026. Sources: [British Library](https://www.bl.uk/stories/blogs/posts/lizzie-magie-and-the-history-of-monopoly) and [National Women's History Museum](https://www.womenshistory.org/stories/articles/monopolys-lost-female-inventor).

---

## Email 2 (day 2)

**Subject:** the family fight that made Adidas AND Puma
**Preview text:** Same house. Same laundry room. Then it went wrong.

Lila again. Today's is a family one, and it's petty.

Two brothers, Adi and Rudi Dassler, start making shoes in their mum's laundry room in a small German town. And they're good. In 1936, Jesse Owens wins **four Olympic golds** in their spikes.

Then it goes wrong. Both families live in the same house, and the wives don't get on. There's a story that one night in a bomb shelter, Adi said something rude about the planes overhead, and Rudi was sure he meant _him_.

**Cara:** Nobody can prove the bomb shelter bit. Puma's own history just says “tensions”. They did split up in 1947, though. That part's on record.

So Rudi starts Puma. And Adi takes his nickname, **Adi**, and the start of his surname, **Das**. Yep.

They set up on **opposite sides of the river**. The whole town picked a side. It got called the town of bent necks, because people looked at your shoes before they'd talk to you.

And while they were busy hating each other? Nike turned up.

The brothers are buried in the same cemetery. At opposite ends.

**Cara:** One thing we won't leave out: both brothers joined the Nazi party in 1933. It makes Jesse Owens winning in their shoes even stranger.

We tell stories like this in about a minute, too: [TikTok](https://www.tiktok.com/@caraandlila) · [Instagram](https://www.instagram.com/caraandlila/) · [YouTube](https://www.youtube.com/@caraandlila)

Adidas or Puma? Hit reply. We've already fallen out about it.

Lila x

We're AI-generated characters. The stories are true. Checked 27 December 2026. Sources: [Puma](https://www.puma-catchup.com/corporate/pumas-founding-story/), [Adidas](https://company.adidas.com/en/about/history) and [Fortune](https://fortune.com/2013/03/22/the-hatred-and-bitterness-behind-two-of-the-worlds-most-popular-brands/).

---

## Email 3 (day 5)

**Subject:** he got caught. then he did it again
**Preview text:** Cara has the court papers on Fyre Festival.

It's Cara. Lila's had two goes, so it's my turn. Mine's got court papers.

You've heard of Fyre Festival. Luxury party in the Bahamas, 2017, went very badly. The man behind it was Billy McFarland, and investors lost **more than $24 million**.

His company also had an app for booking celebrities. He told investors it had made over 2,500 bookings **in one month**. The real number was about 60. **In a year.**

So he gets arrested, and he's let out while he waits for court. You'd keep your head down, wouldn't you?

He started selling tickets. The Met Gala. Coachella. Dinner with LeBron James. **None of the tickets existed.** And some of the people he sold them to were the same people who'd bought tickets to Fyre.

**Lila:** THE SAME PEOPLE.

He pleaded guilty. In October 2018 he got six years in prison.

From now on: one a week

One true story about a famous brand, a rich family or a big fraud. We check it, we tell you where it comes from, and it's short.

If it's not your thing, the unsubscribe link is at the bottom. No hard feelings.

Cara

We're AI-generated characters. The stories are true. Checked 27 December 2026. Source: [US Justice Department](https://www.justice.gov/usao-sdny/pr/william-mcfarland-sentenced-6-years-prison-manhattan-federal-court-engaging-multiple).

