# Fairdeal Market

A demo quick-commerce grocery store with a personalised homepage and an AI shopping assistant, built as a Next.js web app and an Expo mobile app on one shared TypeScript core.

- **Personalised homepage:** each shopper's Persona (New user, Regular, Deal Seeker) is derived from their order history and picks a different homepage layout.
- **Shopping assistant:** search, fill the cart and check out by chat. It runs on Claude when an API key is set, and on a rule-based demo assistant otherwise. Orders are placed only after the shopper confirms a summary of the exact cart.

## Run

Requirements: Node 22 (`.nvmrc`) and pnpm.

```bash
pnpm install
pnpm dev:web       # http://localhost:3000
pnpm dev:mobile    # Expo; start dev:web first for the assistant
pnpm test          # shared unit tests
pnpm typecheck && pnpm lint
```

The assistant: copy `.env.example` to `apps/web/.env.local`. Without `ANTHROPIC_API_KEY` it runs in demo mode. The key is read only on the server; never prefix it with `NEXT_PUBLIC_` or `EXPO_PUBLIC_`.

Demo shoppers can be switched on the Profile page: Aarav (New user), Meera (Regular), Rohan (Deal Seeker). "Reset demo" restores the seed data.

## Structure

| Folder | What it holds |
|---|---|
| `packages/shared` | Types, JSON data, pricing, personas, homepage layout, search, the cart store (zustand/vanilla), and the assistant: tools, demo assistant, confirmation guard and chat controller |
| `apps/web` | Next.js app and the only server code: `app/api/chat/route.ts` |
| `apps/mobile` | Expo Router app |

Business rules live only in `packages/shared`; the apps share logic, not UI components. Domain terms are defined in [GLOSSARY.md](GLOSSARY.md).

There is no backend or database: the catalog and shoppers are JSON, and carts and orders are stored on the device.
