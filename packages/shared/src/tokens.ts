import type { Accent } from "./types";

/**
 * Design tokens: the single source of colours, type, spacing, radii and shadows
 * for web (exposed as CSS variables for Tailwind) and mobile (StyleSheet).
 */

export const colors = {
  brand: "#0F7B5F",
  brandStrong: "#0A5C47",
  brandSoft: "#E3F4EE",

  deal: "#E5483B",
  dealStrong: "#C2362B",
  dealSoft: "#FDECEA",

  calm: "#2E5E8C",
  calmSoft: "#E8F0F8",

  amber: "#F5A524",
  amberSoft: "#FFF4DE",

  ink: "#0E1B17",
  inkMuted: "#55635E",
  inkSubtle: "#8A9792",
  line: "#E4E8E6",
  canvas: "#F5F7F6",
  surface: "#FFFFFF",

  success: "#14915F",
  danger: "#D93A30",
} as const;

/** Each Persona's accent, as named in layouts.json. */
export const accents: Record<Accent, { solid: string; strong: string; soft: string }> = {
  brand: { solid: colors.brand, strong: colors.brandStrong, soft: colors.brandSoft },
  calm: { solid: colors.calm, strong: colors.ink, soft: colors.calmSoft },
  deal: { solid: colors.deal, strong: colors.dealStrong, soft: colors.dealSoft },
};

/** 4-pt spacing scale, in px. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const fontSizes = { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28, display: 36 } as const;

export const fontWeights = { regular: "400", medium: "500", semibold: "600", bold: "700", extrabold: "800" } as const;

export const shadows = {
  card: "0 1px 2px rgba(14,27,23,0.04), 0 4px 16px rgba(14,27,23,0.06)",
  raised: "0 8px 32px rgba(14,27,23,0.14)",
} as const;
