# Fairdeal Market

A demo quick-commerce grocery store for India, with a personalised homepage and an AI shopping assistant. It is built as a Next.js web app and an Expo mobile app on one shared TypeScript core.

- **Personalised homepage:** each shopper's Persona (New user, Regular, Deal Seeker) is derived from their order history and gets a different homepage layout.
- **Shopping assistant:** search, fill the cart and check out by chat. It runs on Claude when an API key is set, and on a rule-based demo assistant otherwise. An order is placed only after the shopper confirms a summary of the exact cart.

**Live demo:** https://fairdeal-market.vercel.app (demo assistant mode; no model key is configured)

## For reviewers

Start here:

1. [GLOSSARY.md](GLOSSARY.md): the domain terms used in code (User, Persona, Variant, MRP, Selling Price, Discounted Order…).
2. `packages/shared/src/logic/pricing.ts` and `persona.ts`: all money and persona rules, in about 100 lines.
3. `packages/shared/src/assistant/tools.ts` and `chat-controller.ts`: what the assistant can do and how its cart changes are applied. This is the riskiest area.
4. `apps/web/app/api/chat/route.ts`: the only server code. It validates requests and holds the model key.
5. `apps/mobile/src/app/`: the Expo screens. They mirror the web app and differ only in presentation.

### Key decisions

| Decision | Why |
|---|---|
| **One shared core, separate UIs.** Rules, data, state and assistant logic live in `packages/shared`; each app has its own components. | Web and mobile can't disagree on prices or homepage content. Each platform keeps native UI conventions. |
| **No backend service.** Catalog and shoppers are JSON; carts and orders are stored on the device (localStorage or AsyncStorage). | The brief allows mocked data, and this keeps setup to one command. The store is built so an API could replace it later. |
| **The Persona is derived, never stored.** | A shopper's Persona changes with what they buy, which is the point of the demo. |
| **Money is integer paise.** Only display code formats rupees. | No floating-point rounding errors. |
| **Assistant tools run on the server against a copy of the cart; the client applies the changes.** | The model never sees a price it didn't get from a tool, and the same tool code runs in demo and live modes. |
| **Orders need explicit confirmation.** `confirm_order` is refused unless a summary of the same cart was shown in an earlier turn. A summary is used up once its order is placed. | An order can't be placed without the shopper seeing it first. |
| **The API key is server-only.** | It is read from `ANTHROPIC_API_KEY` in the server environment only. It never reaches the browser or the mobile app. |

### Security

- No secrets are committed. `.env.example` lists the variables with empty values. `.env*.local` files are git-ignored.
- `/api/chat` is public, so it limits request size, transcript length and roles, and applies a per-IP rate limit. CORS only allows origins listed in `ALLOWED_ORIGINS`. Native apps send no origin.
- The rate limit is per server instance. For production, add a host-level limit (for example the Vercel firewall).
- In the deployed demo there is no key, so the assistant runs in rule-based mode and makes no model calls.

## Run it

Requirements: Node 22 (see `.nvmrc`) and pnpm.

```bash
pnpm install
pnpm test          # shared unit tests (66)
pnpm typecheck
pnpm lint
pnpm dev:web       # web app on http://localhost:3000
pnpm dev:mobile    # Expo; press a (Android) or w (web)
```

- **Web:** open http://localhost:3000. Switch shoppers on the Profile page. "Reset demo" restores the seed data.
- **Mobile:** start `pnpm dev:web` first. The app finds the web server on your machine automatically, so the assistant works. Browsing, cart and checkout work without it.
- **Assistant mode:** without a key it runs in demo mode. To use Claude, copy `.env.example` to `apps/web/.env.local` and set `ANTHROPIC_API_KEY`. `ASSISTANT_MODE=demo|live` forces a mode.

Demo shoppers:

| Shopper | Orders | Persona |
|---|---|---|
| Aarav | none | New user (first-order coupon applies) |
| Meera | 8, mostly full price | Regular (Buy Again first) |
| Rohan | 4, mostly discounted | Deal Seeker (deal-led layout) |

## Repository layout

```
packages/shared/     Types, JSON data, pricing, personas, homepage layout, search,
                     cart store (zustand/vanilla), assistant tools, demo assistant,
                     confirmation guard, client chat controller, tests
apps/web/            Next.js app; app/api/chat is the only server code
apps/mobile/         Expo Router app (tabs: Home, Checkout, Profile; assistant modal)
.github/workflows/   CI: install, typecheck, lint, test, web build
```

## Testing

- **Shared (66 tests):** pricing, personas, homepage layout, search, store (per-user carts, validation, placing orders, cart cleanup), assistant tools and confirmation guard, the demo journeys, the chat controller, quantity limits, and seed-data integrity (including that every product photo exists on web and mobile).
- **Checked by hand:** the web chat (in a browser, order placed end to end), the API route (limits, CORS, rate limit, demo flow), the Expo app in an Android emulator, and production deploy health.
- **Not covered by automated tests:** React components, the live Claude loop and the mobile screens. These are listed as known gaps below.

## Known limitations

These are deliberate trade-offs for a demo, or known gaps:

- **No real payments, delivery or accounts.** Payment is simulated. Orders exist only on the device that placed them.
- **Stock is fixed seed data.** The out-of-stock cases are set up for the demo.
- **Assistant conversations are in memory** and are lost on reload.
- **Photos are free-licence stand-ins.** Several are not exact brand matches. Sources are in `apps/web/public/images/products/CREDITS.md`.
- **Cart edits during the simulated payment** are not blocked yet.
- **The live assistant is not exercised in the deployed demo** (no key), and the live loop has no automated tests.
- **No authentication.** Shoppers are switched from a list.
