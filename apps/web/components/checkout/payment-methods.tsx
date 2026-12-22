import { Banknote, CreditCard, Smartphone, ShieldCheck, type LucideIcon } from "lucide-react";
import { PAYMENT_OPTIONS, type PaymentMethodId } from "@fairdeal/shared";

const ICONS: Record<PaymentMethodId, LucideIcon> = { upi: Smartphone, card: CreditCard, cod: Banknote };

export function PaymentMethods({ value, onChange }: { value: PaymentMethodId; onChange: (id: PaymentMethodId) => void }) {
  return (
    <>
      <div className="grid gap-2 sm:grid-cols-3">
        {PAYMENT_OPTIONS.map(({ id, label, hint }) => {
          const Icon = ICONS[id];
          return (
            <label
              key={id}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border-[1.5px] p-3 transition ${
                value === id ? "border-brand bg-brand-soft/60" : "border-line hover:border-ink-subtle"
              }`}
            >
              <input type="radio" name="payment" value={id} checked={value === id} onChange={() => onChange(id)} className="sr-only" />
              <Icon className={`mt-0.5 size-5 ${value === id ? "text-brand" : "text-ink-muted"}`} />
              <span>
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-ink-muted">{hint}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-subtle">
        <ShieldCheck className="size-3.5" /> Simulated payment for this demo. No money is charged.
      </p>
    </>
  );
}
