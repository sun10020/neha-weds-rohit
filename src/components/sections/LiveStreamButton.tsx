"use client";

import { Radio } from "lucide-react";
import { startTransition, useEffect, useState } from "react";
import { sectionEnabled } from "@/config/features";
import { wedding } from "@/config/wedding";
import { T } from "@/i18n/T";
import { cn } from "@/lib/utils";

/** "Watch live" button, visible only during the configured streaming window. */
export function LiveStreamButton({ className }: { className?: string }) {
  const { url, label, showFrom, showUntil } = wedding.liveStream;
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!url) return;
    const check = () => {
      const now = Date.now();
      startTransition(() => setLive(now >= new Date(showFrom).getTime() && now <= new Date(showUntil).getTime()));
    };
    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, [url, showFrom, showUntil]);

  if (!url || !live || !sectionEnabled("liveStream")) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-12 items-center gap-2 rounded-full bg-maroon px-6 font-bold text-ivory shadow-[var(--shadow-card)] transition hover:brightness-110",
        className,
      )}
      data-testid="live-stream"
    >
      <span className="relative flex size-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ivory opacity-75" />
        <span className="relative inline-flex size-2.5 rounded-full bg-ivory" />
      </span>
      <Radio className="size-4" aria-hidden />
      <T>{label}</T>
    </a>
  );
}
