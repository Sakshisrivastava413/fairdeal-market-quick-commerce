import { PERSONA_LABELS, type Persona } from "@fairdeal/shared";
import { BadgePercent, Repeat, Sparkles } from "lucide-react";

const STYLES: Record<Persona, { className: string; Icon: typeof Sparkles }> = {
  new: { className: "bg-brand-soft text-brand-strong", Icon: Sparkles },
  regular: { className: "bg-calm-soft text-calm", Icon: Repeat },
  dealSeeker: { className: "bg-deal-soft text-deal-strong", Icon: BadgePercent },
};

export function PersonaBadge({ persona, size = "sm" }: { persona: Persona; size?: "sm" | "md" }) {
  const { className, Icon } = STYLES[persona];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${className} ${
        size === "md" ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs"
      }`}
    >
      <Icon className={size === "md" ? "size-4" : "size-3.5"} strokeWidth={2.5} />
      {PERSONA_LABELS[persona]}
    </span>
  );
}
