import { MapPin } from "lucide-react";
import type { PersonaResult, User } from "@fairdeal/shared";
import { Avatar } from "@/components/ui/avatar";
import { PersonaBadge } from "@/components/ui/persona-badge";

export function ProfileHeader({ user, persona }: { user: User; persona: PersonaResult }) {
  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
      <Avatar user={user} size={72} />
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-extrabold tracking-tight">{user.name}</h1>
        <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-muted">
          <MapPin className="mt-0.5 size-4 shrink-0" /> {user.address}
        </p>
      </div>
      <div className="rounded-2xl bg-canvas p-3 sm:text-right">
        <PersonaBadge persona={persona.persona} size="md" />
        <p className="mt-1.5 text-xs text-ink-muted">{persona.reason}</p>
      </div>
    </section>
  );
}
