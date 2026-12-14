import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { BatteryCharging, Clock, Lock, Wifi } from "lucide-react";
import { notFound } from "next/navigation";
import { pageEnabled } from "@/config/features";
import { wedding } from "@/config/wedding";
import { getUploadPortalStatus } from "@/lib/env";
import { BackToTop } from "@/components/layout/FloatingControls";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { Mandala } from "@/components/illustrations/Mandala";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { WeddingUploadForm } from "@/components/uploads/WeddingUploadForm";
import { T } from "@/i18n/T";

export const metadata: Metadata = {
  title: "Share Memories",
  description: `Upload your photos and videos from ${wedding.bride.firstName} & ${wedding.groom.firstName}'s wedding celebrations.`,
  openGraph: {
    title: `Share your wedding memories with ${wedding.bride.firstName} & ${wedding.groom.firstName}`,
    description: wedding.sections.uploadPage.subtitle,
    url: "/share-memories",
  },
};

async function UploadPortal() {
  // Read configuration at request time (not baked in at build).
  await connection();
  return <WeddingUploadForm status={getUploadPortalStatus()} />;
}

function PortalSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading upload form">
      {[0, 1].map((i) => (
        <div key={i} className="paper gold-frame h-72 animate-pulse rounded-[2rem] opacity-70" />
      ))}
    </div>
  );
}

const TIP_ICONS = { wifi: Wifi, clock: Clock, battery: BatteryCharging, lock: Lock } as const;
const page = wedding.sections.uploadPage;

export default function ShareMemoriesPage() {
  if (!pageEnabled("shareMemories")) notFound();
  return (
    <>
      <Navbar />
      <main id="main" className="relative overflow-hidden pb-16 pt-28 sm:pt-32">
        <Mandala className="absolute -right-48 -top-24 -z-10 w-[36rem] animate-spin-slow opacity-[0.1]" />
        <FloralCorner corner="top-left" className="absolute -left-6 top-16 -z-10 hidden w-56 opacity-90 sm:block" />

        <header className="mx-auto max-w-3xl px-5 text-center">
          <p className="eyebrow">{wedding.hashtag}</p>
          <h1 className="mt-3 text-[2.9rem] font-medium leading-[1.05] sm:text-7xl"><T>{page.title}</T></h1>
          <OrnamentDivider className="mt-5" />
          <p className="mt-5 font-serif text-xl italic text-ink-soft sm:text-2xl">
            <T>{page.subtitle}</T>
          </p>
        </header>

        <div className="mx-auto mt-12 max-w-4xl px-4 sm:px-5">
          <Suspense fallback={<PortalSkeleton />}>
            <UploadPortal />
          </Suspense>
        </div>

        <section aria-labelledby="tips-title" className="mx-auto mt-16 max-w-4xl px-5">
          <h2 id="tips-title" className="text-center text-3xl font-medium">
            <T>{page.tipsTitle}</T>
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {page.tips.map(({ icon, title, text }) => {
              const Icon = TIP_ICONS[icon] ?? Lock;
              return (
              <li key={title} className="flex gap-4 rounded-3xl border border-gold/30 bg-ivory/80 p-5 shadow-[var(--shadow-card)]">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-dark">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-bold text-ink-dark"><T>{title}</T></p>
                  <p className="text-sm text-ink"><T>{text}</T></p>
                </div>
              </li>
              );
            })}
          </ul>
        </section>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
