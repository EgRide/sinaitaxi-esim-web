# Decisions made while building the new look

Each point was unclear or a choice; the safest option was taken. "Owner" marks what a person must still decide.

## Same as before

- Payment, order, polling, sign-in and admin code (`src/lib`, `src/data`, `src/app/api/session`) is the live site's. `tests/names.test.ts` compares it with the live version last merged here (8da32a1). Two small files stand beside it: `customer-switch.ts` and `topup-actions.ts`.
- Merged from the live site on 24 December 2026: the admin "Sign out" fix, the removed rating and the removed claims.
- Every address, redirect and status is the same. `npm run check:seo -- --list` prints every difference from the old site; `tests/before.json` holds the old answers.
- The admin pages keep their own look (`src/app/admin.css`) and functions. They had no new design. They show the right logo now, and some spacing moved by a few pixels.

## Checkout

- **Paying takes the place of the plans on the same address**, with "Change plan" and the focus on the heading. Going back keeps the same one-time key, so no second order is made.
- **The receipt's key now goes along after paying.** Before, a customer was sent to their receipt without it.
- **Paused sales** have no question of their own in the API; its refusal of a purchase is recognised by its words (`src/buy/errors.ts`), "sales are unavailable" or "sales are paused", as written in its `airalo.ts` and `airaloErrors.ts`. Better: an answer such as `GET /v1/status`.
- **Topping up from My eSIMs, signed in, was refused by the API** (no key in the link, and the browser cannot read the session). `topupCheckoutAction` adds the session on the server.
- The cheapest top-up is chosen first.
- After a top-up payment the page first says "Confirming your payment…" and not "Your payment went through", until the API says so.
- **Switch account** is new in the design: it signs out and comes back to the same country.
- A lost connection is told in words. Before, a customer could read "Failed to fetch".
- Plans carry only facts the API gives. The drawing's "4G and 5G" and "Hotspot allowed" are not shown.

## Words

- "200+" is the real number from the API everywhere. Without an answer from the API there is no number.
- **Refunds.** Places that promised an automatic refund, or one within 5 working days, now say that our team checks and sends the full amount back. No button promises a refund, because the API has none for customers.
- "No account required" and "No mobile app" are gone: an account is needed, and the apps are coming.
- **Claims nobody can prove are gone** (owner's decision, 24 December 2026): "60 seconds", "about a minute", "80% less", "60% less", "99.9% uptime", ratings. In their place: the real number of destinations, one QR code, support 24/7. The list is `scripts/claims.ts`; `npm test` and `npm run check:seo` fail when one comes back.
- By the same rule, though not named by the owner: "Why is Sinai Taxi cheaper than carrier roaming?" (with "600+ carriers" and "pass most of the saving on") became the design's neutral "How is this different from carrier roaming?"; on the plans "Most popular" became "Longest" and "Best value" became "Lowest price", which is what the code really picks; "Three taps" became "Three steps"; "1 to 2 seconds" and "a few minutes after landing" went.
- Kept, as on the live site: "Instant activation", "Refund if it doesn’t work: Yes" and "QR code can be re-issued: Yes" in the comparison, the heading "Popular destinations" (a fixed list), and "usually takes a few seconds" on a paid order. **Owner: confirm.**
- "Trusted by 10,000+" from the design is not used: nothing shows it is true.
- The legal texts are the old ones except for the refund promises above, the WhatsApp number (+44 1748 220006) and the privacy page's subtitle, which said no account is made. The texts themselves still say no account is needed (privacy §1, terms §1) and speak of re-issuing. **Owner: approve new texts and their dates.** Our changes did not get a new date.

## Being found

- Removed from the structured data because nothing on the site shows it: a rating (4.8 from 120), a wrong logo address, an Egyptian address, Arabic, and profiles nobody confirmed.
- `why-us` and the legal pages named the home page as their original, which tells a search engine to drop them. Each now names itself. So does `/login`.
- The legal titles ended with the site's name twice; now once.
- `/reset-password`, orders, top-ups, account and admin are `noindex` and never kept by a cache. Orders, top-ups and the password page also send no referrer, because their address holds a key.
- An API that does not answer gives an error (500) for a country page and the site map. Before: "not found" and a short site map, which would make search engines drop pages.
- The site map gives a date only where we know it. The API gives none for countries.
- With no new settings the live address is open to search engines, as today. Anything on Vercel that is not its production, another `SITE_URL` or `SITE_INDEXING=off` closes a copy: `robots.txt` refuses everyone, the site map is empty, every page says `noindex` and so does the header of every answer (`isOpen` in `src/site/live-address.ts`).
- Without `VERCEL_ENV` the site stays open. Vercel can hide that name from a project; closing then would take the live site out of Google.
- `/api/revalidate` only tells IndexNow. Prices are never older than 30 seconds.
- On an unknown address the server answers 404 and the words are drawn by JavaScript; that is how Next.js handles it. Without JavaScript that one page is empty.

## Look

- Logo and browser icon are the mobile apps' (PLAN.md), not the drawing's word mark and SIM chip.
- A wrong answer in a form is told in one line above its button, not on the field as drawn: the sign-in code gives one sentence and no field.
- Two-letter country chips take the place of flag pictures, as drawn.
- The drawing's "EN, EUR" button is not there: there is one language and one currency. The menu says "Prices in EUR".
- The install page shows a SIM card with a QR icon, not a made-up QR code someone could scan.
- An order for a regional plan says "40 countries", not the country it was bought for: `GET /v1/orders/:id` does not say which. `My eSIMs` does know it.
- The profile still says "Country ID 77", as today: the sign-in service sends a number and no name.
- The "Need a ride too?" bar was built but switched off on the live site because it covered the header. It now stands inside the page, so it is back.
- The top-up page shows the plan that was bought, not what is left of it (the drawing has "1.8 GB left").
- No `loading.tsx` above a page that can answer 404 or redirect: Next.js would then answer 200. Waiting shows on the link that was clicked.
- Search puts a country's own two letters and names that begin with the words first. Before, "eg" and Enter opened Bosnia & Herzegovina.
- After signing in, only a page of this site can follow (`safeNext`). Before, `?next=` could send a customer anywhere.

## Not built, because the API has nothing for it

- Asking for a refund on the site (EwRefund) and asking for a new link (EwNewLink): the pages offer WhatsApp and email.
- The emails (EwEmails) are made by the API.
- There is no enforcing content security policy yet; it needs a trial on a copy with the real card form.
