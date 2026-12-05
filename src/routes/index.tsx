import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const Analyzer = lazy(() => import("@/components/argus/Analyzer"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ARGUS AI — Clash of Clans Base Scanner" },
      { name: "description", content: "Upload a Clash of Clans base screenshot to detect buildings, levels, weaknesses and get an attack plan." },
      { property: "og:title", content: "ARGUS AI — Clash of Clans Base Scanner" },
      { property: "og:description", content: "Detect buildings and levels, spot weaknesses and plan your attack." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const fallback = <div className="h-96 animate-pulse rounded-xl bg-card" />;
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Base intelligence</p>
        <h1 className="font-display text-5xl sm:text-6xl">ARGUS <span className="text-primary">AI</span></h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Upload a screenshot of any Clash of Clans base. ARGUS finds every building, reads its level, marks weak spots and suggests how to attack.
        </p>
      </header>
      <ClientOnly fallback={fallback}>
        <Suspense fallback={fallback}><Analyzer /></Suspense>
      </ClientOnly>
    </main>
  );
}
