# Fairdeal mobile (Expo)

The Expo version of the Fairdeal store. It uses the same shared core as the web app (`@fairdeal/shared`): catalog, pricing, personas, cart store and the assistant's client logic. Only the screens are written for React Native.

## Run

```bash
pnpm install          # from the repo root
pnpm dev:web          # the assistant's API: /api/chat on port 3000
pnpm dev:mobile       # then press a (Android), i (iOS) or w (web)
```

In development the app calls `/api/chat` on the machine running Expo (`http://<that host>:3000`), so start the web app first. To use another server, set `EXPO_PUBLIC_API_URL`. Release builds use the deployed web app.

Browsing, cart and checkout work without the web app; only the assistant needs it.

## Layout

- `src/app/`: Expo Router screens: tabs (Home, Checkout, Profile), plus modals for the assistant, a category and a product.
- `src/lib/`: the shared shop store with AsyncStorage (`store.ts`), React hooks, theme, API config, and `images.ts` (bundled photos for the shared image paths).
- `src/components/`: cards, homepage sections, price and quantity controls.
- `src/assistant/`: `useChat()` over the shared chat controller, and the chat's rich message cards.

Photos are bundled from `assets/images` (credits in `CREDITS-*.md`). When a product photo is added, add it to `src/lib/images.ts` too. A data-integrity test checks this.
