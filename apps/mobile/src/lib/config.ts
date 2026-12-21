/**
 * Where the mobile app finds the Fairdeal web deployment: the /api/chat route and
 * the public/ images. Set EXPO_PUBLIC_API_URL to point at a local web server.
 */
export const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "https://fairdeal-market.vercel.app";

/** Turns a path from the shared data (e.g. /images/products/x.jpg) into a full URL. */
export function assetUrl(path: string): string {
  return `${API_BASE}${path}`;
}
