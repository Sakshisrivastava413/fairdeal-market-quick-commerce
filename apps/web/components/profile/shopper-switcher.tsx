import { Check } from "lucide-react";
import type { PersonaResult, User } from "@fairdeal/shared";
import { Avatar } from "@/components/ui/avatar";
import { PersonaBadge } from "@/components/ui/persona-badge";

export interface ShopperInfo {
  user: User;
  persona: PersonaResult;
  cartCount: number;
  active: boolean;
}

export function ShopperSwitcher({ shoppers, onSwitch }: { shoppers: ShopperInfo[]; onSwitch: (userId: string) => void }) {
  return (
    <section>
      <h2 className="text-lg font-bold">Switch shopper</h2>
      <p className="mb-3 text-sm text-ink-muted">Each shopper sees a different homepage, based on what they&apos;ve ordered.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {shoppers.map((s) => (
          <ShopperCard key={s.user.id} shopper={s} onSwitch={onSwitch} />
        ))}
      </div>
    </section>
  );
}

function ShopperCard({ shopper: { user, persona, cartCount, active }, onSwitch }: { shopper: ShopperInfo; onSwitch: (userId: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSwitch(user.id)}
      aria-pressed={active}
      className={`relative flex items-center gap-3 rounded-2xl bg-surface p-4 text-left shadow-card transition hover:-translate-y-0.5 ${
        active ? "ring-2 ring-brand" : ""
      }`}
    >
      <Avatar user={user} size={48} />
      <div className="min-w-0 flex-1">
        <p className="font-bold">{user.name.split(" ")[0]}</p>
        <div className="mt-1">
          <PersonaBadge persona={persona.persona} />
        </div>
        <p className="mt-1 truncate text-xs text-ink-muted">
          {persona.reason}
          {cartCount > 0 && ` · ${cartCount} in cart`}
        </p>
      </div>
      {active && (
        <span className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full bg-brand text-white">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
