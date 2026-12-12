"use client";

import { motion } from "framer-motion";
import { FlaskConical, Heart, Home, ImagePlus } from "lucide-react";
import { Lotus, Rose } from "@/components/illustrations/botanicals";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { Button, ButtonLink } from "@/components/ui/Button";

interface UploadSuccessProps {
  guestName: string;
  count: number;
  eventLabel: string;
  simulated: boolean;
  onUploadMore: () => void;
}

const BLOOMS = [
  { x: -120, y: -40, r: -20, d: 0.1 },
  { x: 120, y: -50, r: 25, d: 0.2 },
  { x: -90, y: 60, r: 15, d: 0.3 },
  { x: 95, y: 55, r: -15, d: 0.35 },
  { x: 0, y: -95, r: 0, d: 0.15 },
];

export function UploadSuccess({ guestName, count, eventLabel, simulated, onUploadMore }: UploadSuccessProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="paper gold-frame relative overflow-hidden rounded-[2rem] px-6 py-12 text-center shadow-[var(--shadow-soft)] sm:px-12"
      role="status"
      data-testid="upload-success"
    >
      {simulated && (
        <div className="mx-auto mb-8 flex max-w-lg items-start gap-2 rounded-2xl border border-dashed border-rose-dark/50 bg-rose/10 p-4 text-left text-sm text-ink-dark">
          <FlaskConical className="mt-0.5 size-5 shrink-0 text-rose-dark" aria-hidden />
          <span>
            <strong>Development simulation only.</strong> No files were sent to Google Drive. Configure Google Drive credentials to
            enable real uploads.
          </span>
        </div>
      )}

      <div className="relative mx-auto h-40 w-40">
        {BLOOMS.map((b, i) => (
          <motion.svg
            key={i}
            viewBox="-30 -30 60 60"
            className="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2"
            initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
            animate={{ x: b.x * 0.7, y: b.y * 0.7, scale: 1, opacity: 1, rotate: b.r }}
            transition={{ delay: 0.2 + b.d, type: "spring", stiffness: 120, damping: 12 }}
            aria-hidden
          >
            <Rose x={0} y={0} scale={0.9} variant={i % 2 ? "blush" : "rose"} />
          </motion.svg>
        ))}
        <motion.svg
          viewBox="-40 -70 80 80"
          className="absolute inset-0 m-auto size-28"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 140, damping: 11 }}
          aria-hidden
        >
          <Lotus x={0} y={0} />
        </motion.svg>
      </div>

      <h2 className="mt-4 text-4xl font-medium sm:text-5xl">
        {simulated ? "Simulation complete" : "Your memories are now part of our story!"}{" "}
        <Heart className="inline size-8 fill-rose text-rose align-[-0.1em]" aria-label="love" />
      </h2>
      <OrnamentDivider className="mt-4" />
      <p className="mt-5 font-serif text-2xl italic text-ink">Thank you, {guestName}!</p>
      <dl className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 text-left">
        <div className="rounded-2xl border border-gold/30 bg-ivory p-4 text-center">
          <dt className="text-xs font-bold uppercase tracking-[0.18em] text-gold-dark">{simulated ? "Simulated files" : "Files uploaded"}</dt>
          <dd className="mt-1 font-serif text-4xl font-semibold lining-nums text-ink-dark" data-testid="success-count">
            {count}
          </dd>
        </div>
        <div className="rounded-2xl border border-gold/30 bg-ivory p-4 text-center">
          <dt className="text-xs font-bold uppercase tracking-[0.18em] text-gold-dark">Celebration</dt>
          <dd className="mt-2 font-serif text-xl font-semibold leading-tight text-ink-dark">{eventLabel}</dd>
        </div>
      </dl>
      {!simulated && (
        <p className="mx-auto mt-5 max-w-md text-sm text-ink-soft">
          Every file was confirmed by Google Drive and safely delivered to {"the couple's"} private wedding album.
        </p>
      )}

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button variant="primary" size="lg" onClick={onUploadMore} icon={<ImagePlus className="size-5" aria-hidden />}>
          Upload More Memories
        </Button>
        <ButtonLink href="/" variant="outline" size="lg" icon={<Home className="size-5" aria-hidden />}>
          Return to Wedding Website
        </ButtonLink>
      </div>
    </motion.div>
  );
}
