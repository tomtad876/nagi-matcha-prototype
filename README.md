# Nagi — Calm focus, on tap. (prototype)

A high-fidelity, responsive prototype for a workplace matcha machine business. **Nagi One** replaces the office coffee machine with barista-grade matcha, positioned around calmer focus, a steadier lift than coffee, and everyday productivity. Plans bundle the machine, matcha, installation and service.

**Live preview:** [nagi-matcha-prototype.onrender.com](https://nagi-matcha-prototype.onrender.com)  
**Source:** [github.com/tomtad876/nagi-matcha-prototype](https://github.com/tomtad876/nagi-matcha-prototype)

![Nagi desktop hero](preview/desktop-hero.png)

## Run it

No build step or dependencies. From this folder:

```bash
python3 -m http.server 4173
# then open http://localhost:4173
```

Any static file server works, e.g. `npx serve .`.

## What's included

- **Hero** — original inline-SVG concept render of Nagi One, a rotating "no jitters / no crash" badge, a "20 sec" pill and an illustrated "4–6 hr" lift card.
- **Science-led comparison** — a hand-built SVG chart comparing coffee's spike-and-dip with matcha's steadier curve, plus a stats panel covering caffeine, L-theanine, EGCG antioxidants and the "4–6 hour" steady window. A second, larger-label chart is served to phones. Includes an illustrative-model footnote.
- **Meet Nagi One** — interactive Oat / Forest finish picker, four feature callouts, spec bar and a three-drink photo strip (Usucha, Iced, Latte).
- **How it works** — three-step rollout from sizing a plan to ongoing matcha refills, with a 30-day pilot strip.
- **For teams** — photo-led testimonial bento with sample quotes and rating.
- **Plans** — team-size slider that recommends a plan, monthly / annual billing toggle (10% saving), and three plan cards. Plan CTAs prefill the demo form.
- **FAQ** — eight-question accordion.
- **Demo CTA** — validated booking form with an in-page success state and "back to form" reset.
- **Responsive navigation** — full-screen mobile menu with focus trap, Escape-to-close, scroll lock and focus return.
- **Polish** — scroll reveals, chart draw-in, sticky header state, reduced-motion support and skip link.

![Nagi One machine section](preview/desktop-machine.png)

## Interactions to try

| Interaction | Where |
| --- | --- |
| Switch Nagi One between Oat and Forest finishes | Nagi One section → Finish picker |
| Drag the team-size slider from 5 to 80; watch the recommended plan and card highlight change | Plans → recommendation panel |
| Toggle Monthly / Annual and watch prices and per-bowl maths update | Plans → billing toggle |
| Click a plan CTA — it prefills "I'm interested in" on the demo form | Plans → plan cards |
| Open / close FAQ answers | Questions section |
| Submit the demo form with valid details to see the success state | Book a demo section |
| Open the mobile menu, tab through it, press Escape | Mobile / narrow viewport |

## Files

```
index.html              Page markup, inline SVG machine render and icon sprite
styles.css              Design system, layouts, responsive rules, motion
script.js               Menu, finish picker, plans engine, FAQ, form, reveals
assets/
  favicon.svg
  fonts/                Self-hosted Fraunces + Instrument Sans (woff2)
  images/               Optimised WebP photography
preview/                Reference screenshots (desktop + mobile)
```

## Customising

- **Brand & colours** — all main tokens live at the top of `styles.css` in `:root`; the machine's two finishes are CSS-variable sets (`:root` and `:root[data-finish='forest']`).
- **Plans & pricing** — the recommendation engine lives in `PLANS` in `script.js`. Keep the matching `data-monthly` / `data-annual` values and plan features in `index.html` in sync.
- **Copy** — all page copy is plain HTML in `index.html`; no templating or build step.
- **Demo form** — front-end only by design. It validates with native browser validation and shows a success state without sending or storing data. Wire `#demoForm` to your CRM or form endpoint for production.

## Important notes

This is a **concept prototype for demonstration only**. Nagi One, pricing, availability, customer stories, ratings and performance figures are illustrative — not real offers, tests or endorsements. Nothing here is medical advice. Health and caffeine statements should be reviewed by a qualified nutrition/regulatory professional before any real launch, and the "4–6 hour" comparison is explicitly labelled as an illustrative model.

## Credits

- **Product render**: original SVG illustration created for this prototype.
- **Photography** via [Unsplash](https://unsplash.com):
  - Team photo — CoWomen ([source](https://unsplash.com/photos/a-group-of-people-sitting-around-a-wooden-table-ZKHksse8tUU))
  - Usucha bowl — Zed Can ([source](https://unsplash.com/photos/matcha-tea-is-served-in-a-green-bowl-S8pX_1hmTpY))
  - Iced matcha — EJ Aquino ([source](https://unsplash.com/photos/matcha-drinks-and-bowl-on-wood-ztbj3zetpwE))
  - Matcha latte — Liana S ([source](https://unsplash.com/photos/a-cup-of-matcha-latte-with-latte-art-U4kneR_s7bU))
- **Fonts**: Fraunces and Instrument Sans, self-hosted from Google Fonts under the SIL Open Font License.
