# Fairdeal Market

A demo grocery store (Next.js web + Expo mobile) with a homepage that adapts to each shopper and an AI assistant that shops by chat. Both apps share one TypeScript core.

**Live demo:** https://fairdeal-market.vercel.app (assistant in demo mode)

## Demo video

Three recordings, in the order they were made:

1. [Web](https://drive.google.com/file/d/16HMwxPedE8bGIo6dVUzGJTq3LF63veTk/view?usp=sharing) 
2. [Web mobile](https://drive.google.com/file/d/1tHbNIZEHq3I1NaakT2LpA-wYf1dgOkdM/view?usp=sharing)
3. [Android device](https://drive.google.com/file/d/14OhIbtIG7EVCKGu5-rqILPV0inAr-G7b/view?usp=sharing) 

## Where to start

1. [GLOSSARY.md](GLOSSARY.md): domain terms
2. `packages/shared/src/logic/persona.ts`, `pricing.ts`: rules
3. `packages/shared/src/logic/home-layout.ts`: homepage build
4. `packages/shared/src/assistant/tools.ts`, `chat-controller.ts`: assistant cart changes
5. `apps/web/app/api/chat/route.ts`: the only server code
6. `apps/mobile/src/app/`: Expo screens

## Personas

A persona is derived from order history. It sets the homepage.

| | New user | Regular | Deal Seeker |
|---|---|---|---|
| **Rule** | No orders | Not a Deal Seeker | At least half of orders mostly discounted |
| **Demo shopper** | Aarav (0 orders) | Meera (8 orders) | Rohan (4 orders, 3 discounted) |
| **Top of page** | Welcome banner, ₹100 first-order coupon | Buy again | Sale countdown |
| **Then** | Categories, promos, trending, new arrivals | Promos, recommendations, trending | Promos, biggest savings, value packs |
| **Cards** | Large | Compact | Price-led |

- **Derived, never stored:** `resolvePersona(orderHistory)` runs again whenever history changes.
- **Discounted order:** more than half its lines were bought below MRP. Coupons don't count.
- **History:** seed orders from `users.json` plus orders placed on this device. Placing an order can change persona (Aarav becomes Regular after his first order).

## Architecture

```
packages/shared/   pure TypeScript, no React
  data/            catalog, seed users and orders, homepage layouts (JSON)
  logic/           pricing, persona, homepage layout, search, line resolution, payment options, time
  store/           zustand store: current user, carts, placed orders
  assistant/       tools, demo assistant, order confirmation, chat controller

apps/web/          Next.js 16; app/api/chat is the only server code
apps/mobile/       Expo SDK 58; tabs, assistant modal; same folder layout as web (sections, checkout, profile)
```

```mermaid
flowchart LR
  H[Order history] --> P[resolvePersona] --> L["layouts.json<br/>sections for persona"] --> S["Sections filled<br/>from sources"] --> Page[Homepage]
```

- **Homepage:** `layouts.json` lists each persona's sections in order. Each section is filled from a source (e.g. buy-again, discounted). A variant appears once; out-of-stock items sink to the end.
- **Assistant turn:** the app sends its message, cart and past orders to `/api/chat`. The server runs tools on a copy of the cart and returns text, cards and cart changes. The app applies the changes to its own store.
- **Order confirmation:** an order is placed only after a summary of the same cart was shown in an earlier turn. The summary is used up once ordered.
- **Money:** whole paise, one pricing function. Delivery is free from ₹199 (otherwise ₹25); the welcome coupon is ₹100 off a first order of ₹199 or more.
- **Modes:** Claude when `ANTHROPIC_API_KEY` is set, otherwise a rule-based demo assistant. Both run the same tools.

## Key decisions

- **Shared core, separate UI:** rules and state are shared; components are per app.
- **Thin routes, composed screens:** `app/` files only set up the route. Each screen is a short composition of small files in `components/<screen>/`, and reusable pieces (e.g. `orders/OrderLines`, `ui/Card`) live in one place and are shared.
- **Screens read the store, components take props:** a screen gets state and actions from the store and passes them down. Sections like `OrderHistory` or `CartItems` don't touch the store, so they can be reused and tested with plain data.
- **Logic lives in `packages/shared`:** both apps use the same helpers for cart lines, the midnight countdown and payment options. Each app keeps only its own UI.
- **No backend:** catalog and shoppers are JSON; carts and orders stay on the device.
- **Key stays on the server:** `ANTHROPIC_API_KEY` is read only by the route handler.

## Security

- No secrets committed; `.env*.local` is git-ignored.
- `/api/chat` limits request size, transcript length and roles, and rate-limits per IP.
- CORS allows only `ALLOWED_ORIGINS`.

## Run

Requires Node 22 (`.nvmrc`) and pnpm.

```bash
pnpm install
pnpm dev:web       # http://localhost:3000
pnpm dev:mobile    # Expo; start dev:web first
pnpm test && pnpm typecheck && pnpm lint
```

- **Claude mode:** set `ANTHROPIC_API_KEY` in `apps/web/.env.local` (see `.env.example`).
- **Shoppers:** switch on the Profile page; "Reset demo" restores seed data.
