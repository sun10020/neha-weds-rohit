"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import type { UploadItem } from "./types";

/** Overall progress, sticky at the bottom of small screens while uploading. */
export function UploadProgress({ items, simulated }: { items: UploadItem[]; simulated: boolean }) {
  const counted = items.filter((i) => i.status !== "duplicate" && i.status !== "ready");
  const total = counted.reduce((s, i) => s + i.file.size, 0);
  const uploaded = counted.reduce((s, i) => s + Math.min(i.uploadedBytes, i.file.size), 0);
  const done = counted.filter((i) => i.status === "done").length;
  const failed = counted.filter((i) => i.status === "error").length;
  const pct = total ? Math.round((uploaded / total) * 100) : 0;

  return (
    <div
      className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-2xl border border-gold/40 bg-ivory/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur"
      role="status"
      aria-live="polite"
      data-testid="overall-progress"
    >
      <div className="flex items-center justify-between gap-3 text-sm font-bold text-ink-dark">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="size-4 animate-spin text-gold-dark" aria-hidden />
          {simulated ? "Simulating" : "Uploading"} {done}/{counted.length} files
          {failed > 0 && <span className="text-rose-dark">· {failed} failed</span>}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Overall upload progress">
        <div className="h-full rounded-full bg-linear-to-r from-gold to-olive transition-[width] duration-200 ease-linear" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
        <ShieldCheck className="size-3.5 text-olive" aria-hidden />
        {formatBytes(uploaded)} of {formatBytes(total)} · Please keep this page open until it finishes.
      </p>
    </div>
  );
}
