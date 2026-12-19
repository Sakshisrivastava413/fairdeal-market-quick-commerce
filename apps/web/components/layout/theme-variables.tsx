import { accents, colors, shadows } from "@fairdeal/shared";

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Emits design tokens as CSS variables so Tailwind classes resolve to shared values. */
export function ThemeVariables() {
  const vars = [
    ...Object.entries(colors).map(([k, v]) => `--fd-${kebab(k)}:${v};`),
    ...Object.entries(shadows).map(([k, v]) => `--fd-shadow-${kebab(k)}:${v};`),
    `--accent:${accents.brand.solid};--accent-strong:${accents.brand.strong};--accent-soft:${accents.brand.soft};`,
  ].join("");
  return <style dangerouslySetInnerHTML={{ __html: `:root{${vars}}` }} />;
}
