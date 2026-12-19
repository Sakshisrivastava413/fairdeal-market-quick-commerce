import type { User } from "@fairdeal/shared";

const PALETTE: Record<string, string> = {
  aarav: "from-emerald-400 to-teal-600",
  meera: "from-sky-400 to-indigo-600",
  rohan: "from-orange-400 to-rose-600",
};

export function Avatar({ user, size = 40 }: { user: User; size?: number }) {
  const initials = user.name.split(" ").map((p) => p[0]).join("").slice(0, 2);
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white ${PALETTE[user.id] ?? "from-slate-400 to-slate-600"}`}
    >
      {initials}
    </span>
  );
}
