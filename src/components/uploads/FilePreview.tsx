"use client";

import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Copy, FileImage, Film, Loader2, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { formatBytes, cn } from "@/lib/utils";
import type { UploadItem } from "./types";

const STATUS_TEXT: Record<UploadItem["status"], string> = {
  ready: "Ready",
  duplicate: "Already shared",
  queued: "Waiting…",
  preparing: "Preparing…",
  uploading: "Uploading",
  verifying: "Confirming…",
  done: "Uploaded",
  error: "Failed",
};

interface FilePreviewProps {
  item: UploadItem;
  locked: boolean;
  simulated?: boolean;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  onAllowDuplicate: (id: string) => void;
}

export function FilePreview({ item, locked, simulated, onRemove, onRetry, onAllowDuplicate }: FilePreviewProps) {
  const pct = item.file.size ? Math.round((item.uploadedBytes / item.file.size) * 100) : 0;
  const [previewFailed, setPreviewFailed] = useState(false);
  const busy = item.status === "preparing" || item.status === "uploading" || item.status === "verifying";

  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      className={cn(
        "relative flex gap-3 overflow-hidden rounded-2xl border bg-ivory p-2.5 shadow-sm",
        item.status === "error" ? "border-rose-dark/50" : item.status === "done" ? "border-olive/40" : "border-gold/30",
      )}
      data-testid="file-item"
      data-status={item.status}
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-sand sm:size-24">
        {item.previewUrl && !previewFailed && item.kind === "photo" && (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
          <img src={item.previewUrl} alt="" className="h-full w-full object-cover" onError={() => setPreviewFailed(true)} />
        )}
        {item.previewUrl && !previewFailed && item.kind === "video" && (
          <video src={item.previewUrl} muted playsInline preload="metadata" className="h-full w-full object-cover" onError={() => setPreviewFailed(true)} />
        )}
        {(!item.previewUrl || previewFailed) && (
          <div className="grid h-full w-full place-items-center text-gold-dark">
            {item.kind === "video" ? <Film className="size-8" aria-hidden /> : <FileImage className="size-8" aria-hidden />}
          </div>
        )}
        <span className="absolute left-1 top-1 rounded-full bg-ink-dark/70 px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-ivory">
          {item.kind}
        </span>
        {item.status === "done" && (
          <span className="absolute inset-0 grid place-items-center bg-olive/45">
            <CheckCircle2 className="size-9 text-white drop-shadow" aria-hidden />
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div className="min-w-0 pr-8">
          <p className="truncate text-sm font-bold text-ink-dark" title={item.file.name}>
            {item.file.name}
          </p>
          <p className="text-xs text-ink-soft">{formatBytes(item.file.size)}</p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span
              className={cn(
                "inline-flex items-center gap-1",
                item.status === "error" ? "text-rose-dark" : item.status === "done" ? "text-olive-dark" : "text-ink-soft",
              )}
            >
              {busy && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
              {item.status === "error" && <AlertCircle className="size-3.5" aria-hidden />}
              {item.status === "done" && <CheckCircle2 className="size-3.5" aria-hidden />}
              {item.status === "done" && simulated ? "Simulated" : STATUS_TEXT[item.status]}
            </span>
            {(busy || item.status === "done") && <span className="text-ink-soft">{pct}%</span>}
          </div>
          {(busy || item.status === "done" || item.status === "queued") && (
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${item.file.name} upload progress`}>
              <div
                className={cn("h-full rounded-full transition-[width] duration-200 ease-linear", item.status === "done" ? "bg-olive" : "bg-gold")}
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
          {item.status === "error" && item.error && <p className="mt-1 text-xs text-rose-dark">{item.error}</p>}
          {item.status === "duplicate" && (
            <p className="mt-1 text-xs text-ink-soft">
              You already shared this file from this device.{" "}
              {!locked && (
                <button type="button" onClick={() => onAllowDuplicate(item.id)} className="inline-flex items-center gap-1 font-bold text-gold-dark underline">
                  <Copy className="size-3" aria-hidden /> Upload again
                </button>
              )}
            </p>
          )}
          {item.status === "error" && (
            <button
              type="button"
              onClick={() => onRetry(item.id)}
              className="mt-1.5 inline-flex min-h-8 items-center gap-1 rounded-full border border-rose-dark/40 px-3 text-xs font-bold text-rose-dark transition hover:bg-rose/15"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Retry
            </button>
          )}
        </div>
      </div>

      {!locked && item.status !== "done" && !busy && (
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.file.name}`}
          className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full text-ink-soft transition hover:bg-rose/15 hover:text-rose-dark"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </motion.li>
  );
}
