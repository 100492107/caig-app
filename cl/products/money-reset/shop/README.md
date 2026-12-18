# Selling The Money Reset on caraandlila.com with Stripe (14 Dec 2026)

**How it works:** the buy page is caraandlila.com/money-reset (also /shop and /template).
1. The buyer ticks the box (it agrees to the download starting now, so the 14-day cancel right ends, as UK law requires for digital content), then clicks Buy.
2. They pay on Stripe's checkout page.
3. Stripe sends them back to caraandlila.com/thanks.
4. Our site asks Stripe "was this paid?" (`api/download.js`). Only a paid order gets the zip. The zip sits inside that function, not as a public file, so the link can't be shared to get it free. Each link works for 30 days.

**On sale since 18 Dec 2026.** Live payment link: https://buy.stripe.com/6oUdRbcco3l7eeJgv1fUQ00 (plink_1UmiKOQaMkzY6TEPsHP7xaIY, live account). Vercel has the live restricted key. A test purchase passed on 14 Dec (checkout, /thanks, zip matched byte for byte). To pause sales, set `buyUrl` back to "" in `caraandlila/config.js`: the page then says "On sale soon" and sells nothing.

## Joe's steps (Claude never signs up, pays or touches keys)

1. **Stripe account.** Sign up at stripe.com as a UK sole trader (or your business type).
2. **Turn on Managed Payments** (Stripe becomes the seller and handles VAT and sales tax worldwide, for an extra 3.5% a sale). Check in the Dashboard that your account can use it. **If it can't, stop and tell me:** on plain Stripe we'd owe EU VAT from the first sale and need to register for it first.
3. **Add the product:** name "The Money Reset", one-off price. £12 is the page's default; whatever you pick, the price in `config.js` must match. For the tax category, pick the one Stripe offers for downloadable digital products. Upload `cover/cover.png` as the image.
4. **Make a payment link** for it:
   - After payment: choose "Don't show confirmation page" and redirect to
     `https://www.caraandlila.com/thanks?session_id={CHECKOUT_SESSION_ID}` (copy it exactly, curly brackets included).
   - Don't let customers change the quantity.
   - Note the link's id (starts `plink_`).
5. **A key for the website** (Developers > API keys > Create restricted key). Give it **Checkout Sessions: Read** and nothing else. Then in Vercel (caraandlila project > Settings > Environment Variables, Production), add:
   - `STRIPE_SECRET_KEY` = that key. Never paste it in a file or a chat.
   - `STRIPE_PAYMENT_LINKS` = the `plink_...` id (optional; it stops other Stripe sales unlocking the download).
   Then redeploy.
6. **Test first in Stripe's test mode:** repeat steps 4 and 5 with test mode switched on, buy with Stripe's test card, check you land on /thanks and the zip downloads. Then switch both the link and the key to live.
7. **Send me the live link** (https://buy.stripe.com/...). I'll put it in `config.js` as `buyUrl` and push. Or edit that one line yourself.
8. **Refunds:** the terms (section 12) promise a fix, a working copy or a refund if the files don't work, as the law requires. Anything more generous is your call.

## Changing the files later
Rebuild with `python3 ../build.py`, re-zip to `../The-Money-Reset.zip`, then run `python3 make-download.py`. It rewrites `caraandlila/api/download.js` with the new zip inside. Commit and push the site.
