# Fairdeal Market

A demo grocery store (Next.js web + Expo mobile) on one shared TypeScript core.

- **Personalised homepage:** Persona (New user, Regular, Deal Seeker) is derived from order history.
- **AI assistant:** search, cart and checkout by chat. Claude when a key is set, rule-based demo otherwise.
- **Live demo:** https://fairdeal-market.vercel.app (demo mode, no model key)

## Review order

- [GLOSSARY.md](GLOSSARY.md): domain terms used in code
- `packages/shared/src/logic/pricing.ts`, `persona.ts`: money and persona rules
- `packages/shared/src/assistant/tools.ts`, `chat-controller.ts`: assistant actions and cart changes
- `apps/web/app/api/chat/route.ts`: the only server code
- `apps/mobile/src/app/`: Expo screens (mirror the web app)

## Key decisions

- **Shared core, separate UI:** rules, data, state and assistant logic live in `packages/shared`.
- **No backend:** catalog and shoppers are JSON; carts and orders live on the device.
- **Persona is derived, never stored.**
- **Money is integer paise;** only display code formats rupees.
- **Assistant tools run on the server** against a cart copy; the client applies the changes.
- **Orders need confirmation:** `confirm_order` only works after a summary of the same cart was shown.
- **API key is server-only:** `ANTHROPIC_API_KEY` is read on the server and never reaches the apps.

## Security

- No secrets committed; `.env.example` has empty values; `.env*.local` is git-ignored.
- `/api/chat` limits request size, transcript length and roles, and rate-limits per IP (per instance; add a host-level limit in production).
- CORS allows only `ALLOWED_ORIGINS`.

## Run

Requires Node 22 (`.nvmrc`) and pnpm.

```bash
pnpm install
pnpm dev:web       # http://localhost:3000
pnpm dev:mobile    # Expo: press a (Android) or w (web); start dev:web first
pnpm test && pnpm typecheck && pnpm lint
```

- **Claude mode:** copy `.env.example` to `apps/web/.env.local` and set `ANTHROPIC_API_KEY`. Without a key, the assistant runs in demo mode.
- **Demo shoppers** (Profile page): Aarav (New user), Meera (Regular), Rohan (Deal Seeker). "Reset demo" restores seed data.

## Layout

- `packages/shared/`: types, data, logic, cart store, assistant, tests
- `apps/web/`: Next.js app
- `apps/mobile/`: Expo Router app
- `.github/workflows/`: CI (install, typecheck, lint, test, web build)

## Tests

- Shared: 66 unit tests (pricing, personas, layout, search, store, assistant, chat controller, data integrity).
- Not automated: React components, the live Claude loop, mobile screens.

## Known limitations

- No real payments, delivery or accounts; orders stay on the device.
- Stock is fixed seed data; conversations are lost on reload.
- Photos are free-licence stand-ins, not exact brands (credits in `apps/web/public/images/products/CREDITS.md`).
- Cart edits during the simulated payment are not blocked.
