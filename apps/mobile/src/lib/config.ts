import Constants from "expo-constants";

/**
 * Where the assistant's /api/chat lives (ADR-0005). In development it is the web
 * app (`pnpm dev:web`, port 3000) on the machine running Expo, found from Expo's
 * dev-server host, so the app and the server always share the same catalog.
 * EXPO_PUBLIC_API_URL overrides it; release builds use the deployed web app.
 */
const devHost = __DEV__ ? Constants.expoConfig?.hostUri?.split(":")[0] : undefined;

export const API_BASE =
  process.env.EXPO_PUBLIC_API_URL ?? (devHost ? `http://${devHost}:3000` : "https://fairdeal-market.vercel.app");
