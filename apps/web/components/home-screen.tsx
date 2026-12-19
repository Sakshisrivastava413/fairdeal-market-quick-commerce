"use client";

import Link from "next/link";
import { accents } from "@fairdeal/shared";
import { SectionRenderer } from "@/components/sections/section-renderer";
import { PersonaBadge } from "@/components/ui/persona-badge";
import { HomeSkeleton } from "@/components/ui/skeleton";
import { useHomeLayout, useHydrated } from "@/lib/hooks";

export function HomeScreen() {
  const hydrated = useHydrated();
  if (!hydrated) return <HomeSkeleton />;
  return <PersonalizedHome />;
}

function PersonalizedHome() {
  const layout = useHomeLayout();
  const accent = accents[layout.accent];

  return (
    <div
      style={{ "--accent": accent.solid, "--accent-strong": accent.strong, "--accent-soft": accent.soft } as React.CSSProperties}
      className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:pb-16"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{layout.greeting}</h1>
        <Link
          href="/profile"
          className="flex items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 text-xs text-ink-muted shadow-card transition hover:text-ink"
          title="Personalized from your order history. Switch shopper on your profile."
        >
          <PersonaBadge persona={layout.persona.persona} />
          <span className="hidden sm:inline">{layout.persona.reason}</span>
        </Link>
      </div>
      <div key={layout.persona.persona} className="animate-fade space-y-10">
        {layout.sections.map((section) => (
          <SectionRenderer key={section.id} section={section} cardStyle={layout.cardStyle} />
        ))}
      </div>
    </div>
  );
}
