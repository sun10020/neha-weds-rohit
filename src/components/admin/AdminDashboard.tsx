"use client";

import { AlertTriangle, ExternalLink, Film, Image as ImageIcon, LogOut, RefreshCw, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { wedding } from "@/config/wedding";
import type { AdminFailureRecord, AdminUploadRecord } from "@/types/upload";
import { eventLabel, UPLOAD_EVENTS } from "@/lib/upload-validation";
import { cn, formatBytes } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const dateFmt = new Intl.DateTimeFormat(wedding.locale, {
  timeZone: wedding.timezone,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});
const formatWhen = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : dateFmt.format(d).replace(/[\u202f\u00a0]/g, " ");
};

interface AdminDashboardProps {
  records: AdminUploadRecord[];
  failures: AdminFailureRecord[];
  error: string | null;
  driveConfigured: boolean;
}

export function AdminDashboard({ records, failures, error, driveConfigured }: AdminDashboardProps) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [event, setEvent] = useState("all");
  const [kind, setKind] = useState<"all" | "photo" | "video">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter(
      (r) =>
        (event === "all" || r.event === event) &&
        (kind === "all" || r.kind === kind) &&
        (!q || r.guestName.toLowerCase().includes(q) || r.originalName.toLowerCase().includes(q)),
    );
  }, [records, event, kind, query]);

  const photos = records.filter((r) => r.kind === "photo").length;
  const videos = records.length - photos;
  const guests = new Set(records.map((r) => r.guestName.toLowerCase())).size;
  const totalBytes = records.reduce((s, r) => s + r.size, 0);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-medium sm:text-4xl">Shared memories</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => startRefresh(() => router.refresh())} icon={<RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden />}>
            Refresh
          </Button>
          <Button variant="ghost" size="sm" onClick={logout} icon={<LogOut className="size-4" aria-hidden />}>
            Sign out
          </Button>
        </div>
      </div>

      {!driveConfigured && (
        <p className="rounded-2xl border border-dashed border-rose-dark/50 bg-rose/10 p-4 text-sm text-ink-dark" role="alert">
          Google Drive isn&apos;t configured yet, so there are no uploads to show. See the README → “Google Drive setup”.
        </p>
      )}
      {error && (
        <p className="flex items-start gap-2 rounded-2xl border border-rose-dark/40 bg-rose/10 p-4 text-sm text-rose-dark" role="alert">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
        </p>
      )}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Photos", value: photos, icon: ImageIcon },
          { label: "Videos", value: videos, icon: Film },
          { label: "Guests", value: guests, icon: Users },
          { label: "Total size", value: formatBytes(totalBytes), icon: ExternalLink },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="paper rounded-3xl border border-gold/30 p-5 shadow-[var(--shadow-card)]">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold-dark">
              <Icon className="size-4" aria-hidden /> {label}
            </dt>
            <dd className="mt-2 font-serif text-4xl font-semibold lining-nums text-ink-dark" data-testid={`stat-${label.toLowerCase().replace(" ", "-")}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="paper grid gap-3 rounded-3xl border border-gold/30 p-4 shadow-[var(--shadow-card)] sm:grid-cols-[1fr_auto_auto]">
        <label className="relative block">
          <span className="sr-only">Search guest or file name</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input className="field pl-10" placeholder="Search guest or file name…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>
          <span className="sr-only">Filter by event</span>
          <select className="field" value={event} onChange={(e) => setEvent(e.target.value)}>
            <option value="all">All celebrations</option>
            {UPLOAD_EVENTS.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by type</span>
          <select className="field" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="all">Photos &amp; videos</option>
            <option value="photo">Photos only</option>
            <option value="video">Videos only</option>
          </select>
        </label>
      </div>

      <section aria-label="Uploaded files">
        <p className="mb-3 text-sm text-ink-soft">
          Showing {filtered.length} of {records.length} files
        </p>
        {filtered.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-gold/50 p-10 text-center font-serif text-xl italic text-ink-soft">
            {records.length ? "No files match your filters." : "No memories shared yet."}
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2" data-testid="admin-records">
            {filtered.map((r) => (
              <li key={r.id} className="flex items-center gap-4 rounded-2xl border border-gold/25 bg-ivory p-4 shadow-sm">
                <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl", r.kind === "video" ? "bg-[#8e5a4f]/15 text-[#8e5a4f]" : "bg-olive/15 text-olive")}>
                  {r.kind === "video" ? <Film className="size-6" aria-hidden /> : <ImageIcon className="size-6" aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink-dark" title={r.originalName}>
                    {r.originalName}
                  </p>
                  <p className="truncate text-sm text-ink">
                    {r.guestName}
                    {r.guestPhone ? ` · ${r.guestPhone}` : ""}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {eventLabel(r.event)} · {formatBytes(r.size)} · {formatWhen(r.uploadedAt)}
                  </p>
                </div>
                {r.webViewLink && (
                  <a
                    href={r.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-gold/50 px-3 text-sm font-bold text-gold-dark transition hover:bg-gold hover:text-ivory"
                  >
                    Open <ExternalLink className="size-3.5" aria-hidden />
                    <span className="sr-only">{r.originalName} in Google Drive</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="failures-title">
        <h3 id="failures-title" className="flex items-center gap-2 text-2xl font-semibold">
          <AlertTriangle className="size-5 text-rose-dark" aria-hidden /> Failed uploads ({failures.length})
        </h3>
        <p className="mt-1 text-sm text-ink-soft">Uploads guests reported as failed. Many are retried successfully afterwards.</p>
        {failures.length === 0 ? (
          <p className="mt-3 text-sm italic text-ink-soft">No failures reported. 🎉</p>
        ) : (
          <ul className="mt-3 divide-y divide-gold/20 rounded-2xl border border-gold/25 bg-ivory">
            {failures.map((f) => (
              <li key={f.id} className="p-4 text-sm">
                <p className="font-bold text-ink-dark">
                  {f.fileName} <span className="font-normal text-ink-soft">· {f.guestName} · {eventLabel(f.event)}</span>
                </p>
                <p className="text-rose-dark">{f.error}</p>
                <p className="text-xs text-ink-soft">{formatWhen(f.reportedAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
