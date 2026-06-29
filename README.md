# Alpha Indoor Games — website

A cinematic, photography-first marketing site for **Alpha Indoor Games, Sector 42, Gurugram** —
indoor cricket nets with a professional bowling machine, table tennis, and pool, run by Ranji
Trophy cricketer Anoop Ahlawat.

Static site. No build step. Open `index.html` in any browser, or host the folder as-is.

```
index.html        all markup + SEO meta + LocalBusiness schema
css/styles.css    "Floodlit Nets" design system (dark, single red accent)
js/main.js        live open/closed status, scroll reveals, booking form
assets/img/       AI-generated venue photography (swap for real photos anytime)
.taste/           internal scratch (taste-skill copy, screenshots) — not shipped
```

## Design

Built with the **taste-skill** anti-slop framework (github.com/leonxlnx/taste-skill) plus the
official frontend-design taste guidance. Direction: **Bright Energetic Hub** — light, airy,
photo-forward. Reframed from "cricket nets only" to the full games destination (cricket +
bowling machine flagship, snooker, pool, table tennis, boxing, arcade) for players and families.

Brand colours from the venue's real banner/flyer: light surfaces, **electric-blue** accent
(Demon Sports x Alpha), deep-indigo text + footer; green only for the live open/closed dot.
Soft 18px card radius, scorecard numbers in mono, zero em-dashes, scroll-driven motion that
respects `prefers-reduced-motion`. Hero is photo-forward with floating price/hours cards; an
activities bento, numbered "how it works", FAQ accordion, a real-photo coverflow, and a
gear-offer band (SS / SG, up to 35% off).

## Before going live — fill these in

Everything below is a clearly-marked placeholder.

1. **Phone + WhatsApp** — DONE. Real numbers are wired (`+91 79055 39603`, alt `+91 98020 62711`)
   in both `js/main.js` (the two constants) and the visible markup.
2. **Prices** — three rates are still placeholders (`000` / "confirm rate") in the Pricing section
   of `index.html`. The bowling-machine net (₹599 / 20 overs) is the real, researched price.
   This is the only remaining content placeholder.
3. **Reviews** — DONE (honestly). Verbatim attributed reviews are not publicly scrapable (Tripadvisor
   empty, Justdial bot-blocked, Google shows 5.0 with reviews gated behind sign-in). The three cards
   now state the *real recurring themes from Google reviews* (no invented names). Rating shown is
   **5.0 ★ on Google / 209 on Justdial**, summarised as "5★ across 200+ reviews". If you want literal
   named quotes, copy 2-3 from your own Google listing and paste them into the `reviews__grid`.
4. **Coach photo** — DONE. The coaching section uses a real venue photo (`assets/img/real/real-players.jpg`);
   `assets/img/coach.jpg` is no longer referenced.
5. **Photos** — all images in `assets/img/` are AI-generated to match the look. Replace any with
   real venue photos using the same filenames and they appear instantly. Keep them compressed
   (~200-400 KB) for fast loading.
6. **"Inside Alpha" coverflow** — the gallery reads from the `GALLERY` array near the top of
   `js/main.js`. Add real photos to `assets/img/real/` and point the array entries at them
   (`{src, alt}`); the carousel and lightbox update automatically.

## Day / night hero

The hero has two photo variants (`assets/img/hero-nets.jpg` night, `assets/img/hero-day.jpg` day).
It auto-picks by Gurugram time (day 6 AM to 5 PM, night otherwise) and a sun/moon toggle in the
hero lets visitors switch; the choice is remembered in `localStorage`. The rest of the page stays
dark by design. Swap either image to update its variant.

## Animation / libraries

Smooth scrolling uses **Lenis** (loaded from CDN). Everything else (mask-reveal hero, cursor
parallax, magnetic CTAs, spotlight cards, scroll-progress seam, auto-hiding nav, coverflow,
lightbox) is vanilla JS + CSS, and degrades gracefully if the CDN or motion is unavailable.
All motion respects `prefers-reduced-motion`.

## Real online booking (the "later" upgrade)

The booking form already validates and, by default, opens WhatsApp with the details prefilled.
To store bookings server-side instead, set one attribute on the form in `index.html`:

```html
<form class="book__form" id="bookForm" data-endpoint="https://your-api/bookings">
```

The form will `POST` JSON `{name, phone, sport, date, time, note}` to that URL, and fall back to
WhatsApp if the request fails. No other change needed.

## Regenerating the images

The image set was generated with nanobanana (Gemini). To regenerate or tweak:

```bash
python .taste/gen_images.py
```

Then re-compress (keeps load fast):

```bash
python - <<'PY'
from PIL import Image; import os
sizes={"hero-nets":1920,"ambience":1920,"bowling-machine":1400,"batting-net":1400,
       "table-tennis":1200,"pool":1200,"coach":1100}
for n,w in sizes.items():
    p=f"assets/img/{n}.jpg"
    if not os.path.exists(p): continue
    im=Image.open(p).convert("RGB")
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(p,"JPEG",quality=82,optimize=True,progressive=True)
PY
```

## Deploy (free options)

- **Cloudflare Pages / Netlify / Vercel** — drag the folder in, or connect a repo. No config.
- **Any web host** — upload the folder; `index.html` is the entry point.
