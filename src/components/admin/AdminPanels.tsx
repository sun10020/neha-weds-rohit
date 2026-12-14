"use client";

import { Check, Copy, Download, Eye, EyeOff, FolderOpen, Link2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { rsvpEvents } from "@/config/features";
import { wedding } from "@/config/wedding";
import type { RsvpRecord, WishRecord } from "@/types/upload";
import { eventLabel } from "@/lib/upload-validation";
import { personalisedInviteUrl } from "@/lib/invited-guest";
import { whatsAppShareUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const dateFmt = new Intl.DateTimeFormat(wedding.locale, { timeZone: wedding.timezone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const when = (iso: string) => dateFmt.format(new Date(iso)).replace(/[\u202f\u00a0]/g, " ");

function csvCell(v: string | number | undefined) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Latest RSVP per guest (same name + phone) wins. */
function latestPerGuest(rsvps: RsvpRecord[]) {
  const seen = new Map<string, RsvpRecord>();
  for (const r of rsvps) {
    const key = `${r.name.trim().toLowerCase()}|${(r.phone ?? "").replace(/\D/g, "")}`;
    if (!seen.has(key)) seen.set(key, r);
  }
  return [...seen.values()];
}

export function RsvpPanel({ rsvps }: { rsvps: RsvpRecord[] }) {
  const latest = useMemo(() => latestPerGuest(rsvps), [rsvps]);
  const yes = latest.filter((r) => r.attending === "yes");
  const maybe = latest.filter((r) => r.attending === "maybe");
  const no = latest.filter((r) => r.attending === "no");
  const headcount = yes.reduce((s, r) => s + r.guests, 0);
  const perEvent = rsvpEvents.map((e) => ({
    name: e.name,
    guests: yes.filter((r) => r.events.includes(e.id)).reduce((s, r) => s + r.guests, 0),
  }));

  const exportCsv = () => {
    const header = ["Name", "Phone", "Attending", "Guests", "Events", "Food", "Message", "Submitted"];
    const rows = latest.map((r) => [r.name, r.phone, r.attending, r.guests, r.events.map(eventLabel).join("; "), r.dietary, r.message, r.submittedAt]);
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "rsvps.csv" });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="rsvp-admin-title" className="space-y-4" data-testid="admin-rsvps">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="rsvp-admin-title" className="flex items-center gap-2 text-2xl font-semibold">
          <Users className="size-5 text-gold-dark" aria-hidden /> RSVPs ({latest.length})
        </h3>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={!latest.length} icon={<Download className="size-4" aria-hidden />}>
          Export CSV
        </Button>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Attending", yes.length],
          ["Expected guests", headcount],
          ["Maybe", maybe.length],
          ["Declined", no.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-gold/30 bg-ivory p-4 text-center">
            <dt className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">{label}</dt>
            <dd className="font-serif text-3xl font-semibold lining-nums text-ink-dark">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-ink-soft">
        Per celebration: {perEvent.map((e) => `${e.name} ${e.guests}`).join(" · ")}
      </p>
      {latest.length > 0 && (
        <ul className="divide-y divide-gold/20 rounded-2xl border border-gold/25 bg-ivory">
          {latest.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 p-4 text-sm">
              <span>
                <strong className="text-ink-dark">{r.name}</strong>
                {r.phone ? ` · ${r.phone}` : ""} ·{" "}
                <span className={cn("font-bold", r.attending === "yes" ? "text-olive-dark" : r.attending === "no" ? "text-rose-dark" : "text-gold-dark")}>
                  {r.attending === "yes" ? `Yes (${r.guests})` : r.attending === "no" ? "No" : `Maybe (${r.guests})`}
                </span>
                {r.dietary ? ` · ${r.dietary}` : ""}
                {r.message && <span className="block italic text-ink-soft">“{r.message}”</span>}
              </span>
              <span className="text-xs text-ink-soft">{when(r.submittedAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function WishesPanel({ wishes: initial }: { wishes: WishRecord[] }) {
  const [wishes, setWishes] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const toggle = async (w: WishRecord) => {
    setBusy(w.id);
    const res = await fetch("/api/admin/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: w.id, hidden: !w.hidden }),
    });
    if (res.ok) setWishes((all) => all.map((x) => (x.id === w.id ? { ...x, hidden: !w.hidden } : x)));
    setBusy(null);
  };
  return (
    <section aria-labelledby="wishes-admin-title" className="space-y-3" data-testid="admin-wishes">
      <h3 id="wishes-admin-title" className="text-2xl font-semibold">Guestbook ({wishes.length})</h3>
      <p className="text-sm text-ink-soft">Wishes appear on the website immediately. Hide anything you&apos;d rather not show.</p>
      {wishes.length === 0 ? (
        <p className="text-sm italic text-ink-soft">No wishes yet.</p>
      ) : (
        <ul className="divide-y divide-gold/20 rounded-2xl border border-gold/25 bg-ivory">
          {wishes.map((w) => (
            <li key={w.id} className={cn("flex items-start justify-between gap-3 p-4 text-sm", w.hidden && "opacity-50")}>
              <span>
                <strong className="text-ink-dark">{w.name}</strong>
                {w.relationship ? ` · ${w.relationship}` : ""} <span className="text-xs text-ink-soft">· {when(w.createdAt)}</span>
                <span className="block italic text-ink">“{w.message}”</span>
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={busy === w.id}
                onClick={() => toggle(w)}
                icon={w.hidden ? <Eye className="size-4" aria-hidden /> : <EyeOff className="size-4" aria-hidden />}
              >
                {w.hidden ? "Show" : "Hide"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function FolderLinks({ root, folders }: { root: string; folders: Array<{ event: string; photos: string; videos: string }> }) {
  return (
    <section aria-labelledby="folders-title" className="space-y-3">
      <h3 id="folders-title" className="flex items-center gap-2 text-2xl font-semibold">
        <FolderOpen className="size-5 text-gold-dark" aria-hidden /> Drive folders
      </h3>
      <div className="flex flex-wrap gap-2">
        <a href={root} target="_blank" rel="noopener noreferrer" className="rounded-full bg-olive px-4 py-2 text-sm font-bold text-ivory">
          Wedding Memories (all)
        </a>
        {folders.map((f) => (
          <span key={f.event} className="inline-flex overflow-hidden rounded-full border border-gold/50 text-sm font-bold">
            <span className="bg-sand px-3 py-2 text-ink-dark">{eventLabel(f.event)}</span>
            <a href={f.photos} target="_blank" rel="noopener noreferrer" className="px-3 py-2 text-gold-dark hover:bg-gold hover:text-ivory">
              Photos
            </a>
            <a href={f.videos} target="_blank" rel="noopener noreferrer" className="px-3 py-2 text-gold-dark hover:bg-gold hover:text-ivory">
              Videos
            </a>
          </span>
        ))}
      </div>
      <p className="text-xs text-ink-soft">To download everything, open a folder in Google Drive and use “Download” — Drive zips it for you.</p>
    </section>
  );
}

export function InviteLinkGenerator() {
  const [guest, setGuest] = useState("");
  const [hindi, setHindi] = useState(false);
  const [copied, setCopied] = useState(false);
  const base = typeof window !== "undefined" ? (process.env.NEXT_PUBLIC_SITE_URL || window.location.origin) : "";
  const link = guest.trim().length >= 2 && base ? personalisedInviteUrl(base, guest.trim(), hindi ? "hi" : undefined) : "";
  const copy = async () => {
    await navigator.clipboard.writeText(link).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <section aria-labelledby="invite-title" className="space-y-3 rounded-3xl border border-gold/30 bg-ivory p-5" data-testid="invite-generator">
      <h3 id="invite-title" className="flex items-center gap-2 text-2xl font-semibold">
        <Link2 className="size-5 text-gold-dark" aria-hidden /> Personalised invite links
      </h3>
      <p className="text-sm text-ink-soft">The welcome screen greets them by name, and their name is pre-filled in the forms.</p>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <label>
          <span className="sr-only">Guest or family name</span>
          <input className="field" placeholder="e.g. Sharma Family" value={guest} onChange={(e) => setGuest(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm font-bold text-ink-dark">
          <input type="checkbox" className="size-5 accent-[#62694d]" checked={hindi} onChange={(e) => setHindi(e.target.checked)} /> Open in Hindi
        </label>
      </div>
      {link && (
        <div className="space-y-2">
          <code className="block break-all rounded-xl bg-sand p-3 text-xs text-ink-dark" data-testid="invite-link">
            {link}
          </code>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={copy} icon={copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}>
              {copied ? "Copied" : "Copy link"}
            </Button>
            <a
              href={whatsAppShareUrl(`${wedding.whatsapp.shareMessage}\n${link}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#1f7a4d] px-4 text-sm font-bold text-white"
            >
              <WhatsAppIcon className="size-4" /> Send on WhatsApp
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
