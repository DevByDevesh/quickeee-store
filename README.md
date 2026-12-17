# VOID MART — Quickeee Engineering Assignment

A bold, frontend-only shopping flow built for the Quickeee Software Development Intern assignment. Five screens: **Product Listing → Bag → Coupons → Checkout → Payment Success**.

## Stack
- React 18 + Vite
- Plain CSS (custom design system, no UI template)
- JSON data (`src/data/products.json`, `src/data/coupons.json`) — no backend, no database
- `localStorage` for bag, wishlist, applied coupon and last payment method (bag survives refresh)
- Free Unsplash images

## Run locally
```bash
npm install
npm run dev
```
Build: `npm run build` · Preview build: `npm run preview`

## Structure
```
src/
  data/       products.json, coupons.json
  state/      StoreContext.jsx — single source of truth for bag/coupon/totals
  utils/      money.js — Indian ₹ formatting, coupon + totals math
  components/ Header, Listing, Bag, Coupons, Checkout, Success, PriceBox
  App.jsx     screen switcher + always-visible footer
  styles.css  design system, responsive 360px → 1440px
```

## Thought process
- **Design direction:** "VOID MART — gear from another orbit." A premium dark-luxury editorial store: near-black + acid lime + coral on ivory, Fraunces italic display type paired with Space Grotesk, announcement marquee, glassmorphism header/hero product card, rotating orbit badge, trust strip, staggered product cards with hover zoom/shine/quick-add, ticket-style coupons with perforated notches, confetti success state. Deliberately not a generic dashboard/template, per the brief.
- **Totals never lie:** one `totals()` function in `utils/money.js` computes MRP, product discount, coupon discount, delivery (free ≥ ₹999, else ₹49) and payable. Bag, Coupons and Checkout all read from it, so screens can't disagree.
- **Coupons:** flat + percentage (with caps), split Available/Unavailable with "Add ₹X more to unlock", best-offer highlight by actual saving, manual code entry with clear errors, one at a time.
- **Checkout trust:** calm panel layout, sticky summary on desktop, UPI app picks + ID validation, card auto-formatting (groups of 4, MM/YY) with Visa/Mastercard/RuPay detection, net-banking quick picks + full list, COD only under ₹5,000, Pay button shows exact amount and stays disabled until valid, processing state blocks double taps.
- **Failure path:** UPI ID `fail@upi` fails with a retry option; success shows order ID, amount, method, date/time, item summary, estimated delivery, downloadable receipt, and Continue Shopping clears the bag.
- **Edge cases:** skeleton loaders, empty search, empty bag, undo after remove, move to wishlist, variant change inside bag, quantity steppers.
- **Accessibility:** labels on inputs, `aria-label`/`aria-pressed` on icon buttons, visible focus rings, live regions for counts/toasts, keyboard-friendly forms.

## Trade-offs / with more time
- Screen state instead of a router keeps the 5-screen flow simple and explainable; I'd add React Router + product detail pages next.
- Product images are self-hosted in `public/images/` so the flow never breaks on a slow network; a real build would add srcset/WebP variants.
- I'd add unit tests for `money.js` totals/coupon rules and a proper address book.

Made with ❤️ by Dipanshu Zalke
