"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence } from "framer-motion";
import { AlertTriangle, FlaskConical, Info, KeyRound, Lock, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { wedding } from "@/config/wedding";
import type { UploadEventId, UploadPortalStatus } from "@/types/upload";
import { UPLOADED_FINGERPRINTS_KEY } from "@/lib/constants";
import { reportFailure, simulateUpload, uploadFileToDrive, UploadError } from "@/lib/upload-client";
import { canPreviewImage, checkFile, eventLabel, fileFingerprint, UPLOAD_EVENT_IDS, UPLOAD_EVENTS } from "@/lib/upload-validation";
import { cn, formatBytes } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FileDropzone } from "./FileDropzone";
import { FilePreview } from "./FilePreview";
import { UploadProgress } from "./UploadProgress";
import { UploadSuccess } from "./UploadSuccess";
import type { UploadItem } from "./types";

const EVENT_TINTS: Record<UploadEventId, string> = Object.fromEntries([
  ...wedding.events.map((e) => [e.id, e.theme.primary]),
  ["other", "#62694d"],
]) as Record<UploadEventId, string>;

function makeSchema(requiresAccessCode: boolean) {
  return z.object({
    guestName: z.string().trim().min(2, "Please enter your name (at least 2 letters).").max(60, "Name is too long."),
    guestPhone: z
      .string()
      .trim()
      .regex(/^$|^[+\d][\d\s-]{6,19}$/, "Please enter a valid phone number (digits only, optional +country code)."),
    event: z.enum(UPLOAD_EVENT_IDS, { message: "Please choose which celebration these are from." }),
    accessCode: requiresAccessCode
      ? z.string().trim().min(1, "Please enter the access code from your invitation.").max(100)
      : z.string().optional(),
  });
}
type FormValues = z.infer<ReturnType<typeof makeSchema>>;

function loadFingerprints(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(UPLOADED_FINGERPRINTS_KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

function rememberFingerprint(fp: string) {
  try {
    const set = loadFingerprints();
    set.add(fp);
    localStorage.setItem(UPLOADED_FINGERPRINTS_KEY, JSON.stringify([...set].slice(-1000)));
  } catch {
    /* storage unavailable */
  }
}

let idCounter = 0;
const nextId = () => `f${Date.now().toString(36)}${(idCounter++).toString(36)}`;

type Phase = "select" | "uploading" | "review" | "success";

export function WeddingUploadForm({ status }: { status: UploadPortalStatus }) {
  const simulated = status.mode === "simulation";
  const schema = useMemo(() => makeSchema(status.requiresAccessCode), [status.requiresAccessCode]);
  const {
    register,
    handleSubmit,
    setError,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { guestName: "", guestPhone: "", accessCode: "" },
  });
  const selectedEvent = useWatch({ control, name: "event" });

  const [items, setItems] = useState<UploadItem[]>([]);
  const itemsRef = useRef<UploadItem[]>([]);
  const [phase, setPhase] = useState<Phase>("select");
  const [rejections, setRejections] = useState<Array<{ name: string; reason: string }>>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ count: number; event: string; name: string } | null>(null);
  const metaRef = useRef<FormValues | null>(null);
  const runningRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const filesSectionRef = useRef<HTMLDivElement>(null);

  const commit = useCallback((next: UploadItem[]) => {
    itemsRef.current = next;
    setItems(next);
  }, []);
  const patch = useCallback(
    (id: string, update: Partial<UploadItem>) => commit(itemsRef.current.map((i) => (i.id === id ? { ...i, ...update } : i))),
    [commit],
  );

  // Revoke preview URLs on unmount.
  useEffect(() => () => itemsRef.current.forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl)), []);

  // Warn before leaving mid-upload.
  useEffect(() => {
    if (phase !== "uploading") return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [phase]);

  const addFiles = (files: File[]) => {
    setBanner(null);
    const fingerprints = loadFingerprints();
    const existing = new Set(itemsRef.current.map((i) => i.fingerprint));
    const room = wedding.uploads.maxFilesPerBatch - itemsRef.current.filter((i) => i.status !== "done").length;
    const rejected: Array<{ name: string; reason: string }> = [];
    const added: UploadItem[] = [];
    const videoProbe = typeof document !== "undefined" ? document.createElement("video") : null;

    for (const file of files) {
      const check = checkFile(file);
      if (!check.ok) {
        rejected.push({ name: file.name, reason: check.error });
        continue;
      }
      const fingerprint = fileFingerprint(file, "any");
      if (existing.has(fingerprint)) continue;
      if (added.length >= room) {
        rejected.push({ name: file.name, reason: `You can add up to ${wedding.uploads.maxFilesPerBatch} files at a time.` });
        continue;
      }
      existing.add(fingerprint);
      const previewable =
        check.kind === "photo" ? canPreviewImage(check.mime) : Boolean(videoProbe?.canPlayType(check.mime));
      added.push({
        id: nextId(),
        file,
        kind: check.kind,
        mime: check.mime,
        previewUrl: previewable ? URL.createObjectURL(file) : undefined,
        status: fingerprints.has(fingerprint) ? "duplicate" : "ready",
        uploadedBytes: 0,
        fingerprint,
      });
    }
    setRejections(rejected);
    if (added.length) commit([...itemsRef.current, ...added]);
  };

  const removeItem = (id: string) => {
    const item = itemsRef.current.find((i) => i.id === id);
    if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
    commit(itemsRef.current.filter((i) => i.id !== id));
  };

  const clearAll = () => {
    itemsRef.current.forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl));
    commit([]);
    setRejections([]);
  };

  const releaseWakeLock = () => {
    void wakeLockRef.current?.release().catch(() => undefined);
    wakeLockRef.current = null;
  };

  const finishRun = () => {
    runningRef.current = false;
    releaseWakeLock();
    const relevant = itemsRef.current.filter((i) => i.status !== "duplicate");
    const done = relevant.filter((i) => i.status === "done");
    const failed = relevant.filter((i) => i.status === "error");
    const pending = relevant.filter((i) => i.status === "ready");
    if (done.length && !failed.length && !pending.length) {
      const meta = metaRef.current!;
      setSuccess({ count: done.length, event: eventLabel(meta.event), name: meta.guestName.trim().split(" ")[0] ?? meta.guestName });
      setPhase("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setPhase(failed.length ? "review" : "select");
    }
  };

  const runQueue = async () => {
    if (runningRef.current || !metaRef.current) return;
    runningRef.current = true;
    setPhase("uploading");
    const meta = metaRef.current;
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
      wakeLockRef.current = (await nav.wakeLock?.request("screen").catch(() => null)) ?? null;
    } catch {
      /* wake lock unsupported */
    }

    const worker = async () => {
      for (;;) {
        const next = itemsRef.current.find((i) => i.status === "queued");
        if (!next) return;
        patch(next.id, { status: "preparing", uploadedBytes: 0, error: undefined });
        const opts = {
          signal: controller.signal,
          onProgress: (bytes: number) => patch(next.id, { uploadedBytes: bytes }),
          onPhase: (p: "preparing" | "uploading" | "verifying") => patch(next.id, { status: p }),
        };
        try {
          if (simulated) await simulateUpload(next.file, opts);
          else {
            await uploadFileToDrive(
              next.file,
              { guestName: meta.guestName.trim(), guestPhone: meta.guestPhone?.trim(), event: meta.event, accessCode: meta.accessCode },
              opts,
            );
            rememberFingerprint(next.fingerprint);
          }
          patch(next.id, { status: "done", uploadedBytes: next.file.size });
        } catch (err) {
          const e = err instanceof UploadError ? err : new UploadError("Something went wrong. Please retry.", "unknown");
          if (e.code === "aborted") {
            patch(next.id, { status: "ready", uploadedBytes: 0 });
            continue;
          }
          patch(next.id, { status: "error", error: e.message });
          if (e.code === "invalid_access_code") {
            // Stop the batch: every file would fail the same way.
            commit(itemsRef.current.map((i) => (i.status === "queued" ? { ...i, status: "ready" } : i)));
            setError("accessCode", { message: e.message });
            setBanner(e.message);
          } else if (!simulated && e.code !== "not_configured" && e.code !== "bad_origin") {
            reportFailure({ guestName: meta.guestName, event: meta.event, fileName: next.file.name, fileSize: next.file.size, error: e.message });
          }
        }
      }
    };

    await Promise.all(Array.from({ length: Math.max(1, wedding.uploads.concurrency) }, worker));
    finishRun();
  };

  const verifyAccessCode = async (code: string | undefined): Promise<boolean> => {
    if (!status.requiresAccessCode || simulated) return true;
    try {
      const res = await fetch("/api/upload/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessCode: code ?? "" }),
      });
      const json = (await res.json()) as { accessCodeValid?: boolean; error?: string };
      if (!res.ok) {
        setBanner(json.error ?? "Couldn't verify the access code. Please try again.");
        return false;
      }
      if (!json.accessCodeValid) {
        setError("accessCode", { message: "That access code isn't right. Please check your invitation." });
        return false;
      }
      return true;
    } catch {
      setBanner("Network problem — please check your connection.");
      return false;
    }
  };

  const onSubmit = async (values: FormValues) => {
    setBanner(null);
    const toUpload = itemsRef.current.filter((i) => i.status === "ready" || i.status === "error");
    if (!toUpload.length) {
      setBanner("Please add at least one photo or video.");
      filesSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!(await verifyAccessCode(values.accessCode))) return;
    metaRef.current = values;
    commit(itemsRef.current.map((i) => (i.status === "ready" || i.status === "error" ? { ...i, status: "queued", uploadedBytes: 0, error: undefined } : i)));
    void runQueue();
  };

  const retryItem = (id: string) => {
    patch(id, { status: "queued", uploadedBytes: 0, error: undefined });
    if (metaRef.current) void runQueue();
  };

  const retryAllFailed = () => {
    commit(itemsRef.current.map((i) => (i.status === "error" ? { ...i, status: "queued", uploadedBytes: 0, error: undefined } : i)));
    void runQueue();
  };

  const finishWithSuccesses = () => {
    const meta = metaRef.current!;
    const done = itemsRef.current.filter((i) => i.status === "done").length;
    setSuccess({ count: done, event: eventLabel(meta.event), name: meta.guestName.trim().split(" ")[0] ?? meta.guestName });
    setPhase("success");
  };

  const uploadMore = () => {
    const keep = itemsRef.current.filter((i) => i.status !== "done");
    itemsRef.current.filter((i) => i.status === "done").forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl));
    commit(keep.map((i) => (i.status === "error" ? { ...i, status: "ready" as const } : i)));
    setSuccess(null);
    setRejections([]);
    setPhase("select");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelUploads = () => abortRef.current?.abort();

  if (status.mode === "disabled") {
    return (
      <div className="paper gold-frame rounded-[2rem] p-8 text-center shadow-[var(--shadow-card)]" role="status" data-testid="uploads-disabled">
        <Lock className="mx-auto size-10 text-gold-dark" aria-hidden />
        <h2 className="mt-4 text-3xl font-medium">Uploads are opening soon</h2>
        <p className="mx-auto mt-3 max-w-md text-ink">
          The couple is still setting up their private wedding album. Please check back a little later — we can&apos;t wait to
          see your photos!
        </p>
        <ButtonLink href="/" variant="outline" className="mt-6">
          Return to Wedding Website
        </ButtonLink>
      </div>
    );
  }

  if (phase === "success" && success) {
    return <UploadSuccess guestName={success.name} count={success.count} eventLabel={success.event} simulated={simulated} onUploadMore={uploadMore} />;
  }

  const locked = phase === "uploading";
  const active = items.filter((i) => i.status !== "done");
  const photos = items.filter((i) => i.kind === "photo").length;
  const videos = items.filter((i) => i.kind === "video").length;
  const totalSize = items.reduce((s, i) => s + i.file.size, 0);
  const readyCount = items.filter((i) => i.status === "ready" || i.status === "error").length;
  const failedCount = items.filter((i) => i.status === "error").length;
  const doneCount = items.filter((i) => i.status === "done").length;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8" data-testid="upload-form">
      {simulated && (
        <div className="flex gap-3 rounded-2xl border border-dashed border-rose-dark/50 bg-rose/10 p-4 text-sm text-ink-dark" role="note" data-testid="simulation-banner">
          <FlaskConical className="mt-0.5 size-5 shrink-0 text-rose-dark" aria-hidden />
          <div>
            <p>
              <strong>Development simulation mode.</strong> Google Drive isn&apos;t configured, so uploads are simulated and{" "}
              <strong>no files are saved anywhere</strong>.
            </p>
            {status.configIssues.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink-soft">
                {status.configIssues.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Step 1 */}
      <fieldset disabled={locked} className="paper gold-frame rounded-[2rem] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <legend className="sr-only">Your details</legend>
        <p className="eyebrow">Step 1</p>
        <h2 className="mt-1 text-3xl font-medium sm:text-4xl">Tell us who you are</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="up-name" className="label">
              Your name <span className="text-rose-dark">*</span>
            </label>
            <input id="up-name" className="field" autoComplete="name" placeholder="e.g. Priya Malhotra" aria-invalid={errors.guestName ? "true" : "false"} {...register("guestName")} />
            {errors.guestName && <p className="field-error" role="alert">{errors.guestName.message}</p>}
          </div>
          <div>
            <label htmlFor="up-phone" className="label">
              Phone number <span className="font-normal text-ink-soft">(optional)</span>
            </label>
            <input id="up-phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" aria-invalid={errors.guestPhone ? "true" : "false"} {...register("guestPhone")} />
            {errors.guestPhone && <p className="field-error" role="alert">{errors.guestPhone.message}</p>}
          </div>
        </div>

        <div className="mt-6" role="radiogroup" aria-labelledby="up-event-label" aria-invalid={errors.event ? "true" : "false"}>
          <p id="up-event-label" className="label">
            Which celebration are these from? <span className="text-rose-dark">*</span>
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {UPLOAD_EVENTS.map((ev) => {
              const checked = selectedEvent === ev.id;
              return (
                <label
                  key={ev.id}
                  className={cn(
                    "relative flex min-h-14 cursor-pointer items-center gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-sm font-bold transition",
                    checked ? "bg-ivory shadow-[var(--shadow-card)]" : "border-gold/30 bg-ivory/60 hover:border-gold/60",
                  )}
                  style={checked ? { borderColor: EVENT_TINTS[ev.id] } : undefined}
                >
                  <input
                    type="radio"
                    value={ev.id}
                    className="sr-only"
                    {...register("event")}
                    onChange={() => setValue("event", ev.id, { shouldValidate: true })}
                    checked={checked}
                  />
                  <span className="size-3 shrink-0 rounded-full" style={{ background: EVENT_TINTS[ev.id] }} aria-hidden />
                  <span className="leading-tight text-ink-dark">{ev.label}</span>
                </label>
              );
            })}
          </div>
          {errors.event && <p className="field-error" role="alert">{errors.event.message}</p>}
        </div>

        {status.requiresAccessCode && (
          <div className="mt-6 max-w-sm">
            <label htmlFor="up-code" className="label">
              <KeyRound className="mr-1 inline size-4 text-gold-dark" aria-hidden /> Wedding access code <span className="text-rose-dark">*</span>
            </label>
            <input id="up-code" className="field" autoComplete="off" autoCapitalize="none" placeholder="From your invitation" aria-invalid={errors.accessCode ? "true" : "false"} {...register("accessCode")} />
            {errors.accessCode && <p className="field-error" role="alert">{errors.accessCode.message}</p>}
          </div>
        )}
      </fieldset>

      {/* Step 2 */}
      <div ref={filesSectionRef} className="paper gold-frame rounded-[2rem] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <p className="eyebrow">Step 2</p>
        <h2 className="mt-1 text-3xl font-medium sm:text-4xl">Add your photos &amp; videos</h2>
        <div className="mt-6">
          <FileDropzone onFiles={addFiles} disabled={locked} />
        </div>

        {rejections.length > 0 && (
          <div className="mt-4 rounded-2xl border border-rose-dark/30 bg-rose/10 p-4 text-sm" role="alert" data-testid="rejections">
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-2 font-bold text-rose-dark">
                <AlertTriangle className="size-4" aria-hidden /> Some files couldn&apos;t be added
              </p>
              <button type="button" onClick={() => setRejections([])} aria-label="Dismiss" className="grid size-8 place-items-center rounded-full hover:bg-rose/20">
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <ul className="mt-2 space-y-1 text-ink">
              {rejections.slice(0, 6).map((r, i) => (
                <li key={`${r.name}-${i}`}>
                  <span className="font-bold">{r.name}</span> — {r.reason}
                </li>
              ))}
              {rejections.length > 6 && <li>…and {rejections.length - 6} more</li>}
            </ul>
          </div>
        )}

        {items.length > 0 && (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-soft">
              <p data-testid="selection-summary">
                <strong className="text-ink-dark">{items.length}</strong> selected · {photos} photo{photos === 1 ? "" : "s"} · {videos} video
                {videos === 1 ? "" : "s"} · {formatBytes(totalSize)}
              </p>
              {!locked && active.length > 0 && (
                <button type="button" onClick={clearAll} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 font-bold text-ink-soft hover:bg-rose/10 hover:text-rose-dark">
                  <Trash2 className="size-4" aria-hidden /> Clear all
                </button>
              )}
            </div>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2" aria-label="Selected files">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <FilePreview
                    key={item.id}
                    item={item}
                    locked={locked}
                    simulated={simulated}
                    onRemove={removeItem}
                    onRetry={retryItem}
                    onAllowDuplicate={(id) => patch(id, { status: "ready" })}
                  />
                ))}
              </AnimatePresence>
            </ul>
          </>
        )}
      </div>

      {banner && (
        <p className="flex items-start gap-2 rounded-2xl border border-rose-dark/30 bg-rose/10 p-4 text-sm font-bold text-rose-dark" role="alert">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> {banner}
        </p>
      )}

      {phase === "uploading" && (
        <>
          <UploadProgress items={items} simulated={simulated} />
          <div className="text-center">
            <Button variant="ghost" onClick={cancelUploads} size="sm">
              Cancel remaining uploads
            </Button>
          </div>
        </>
      )}

      {phase === "review" && (
        <div className="rounded-2xl border border-gold/40 bg-ivory p-5 text-center shadow-[var(--shadow-card)]" role="status" data-testid="upload-review">
          <p className="font-serif text-2xl text-ink-dark">
            {doneCount} uploaded · {failedCount} need another try
          </p>
          <p className="mt-1 text-sm text-ink-soft">Failed files are kept here — check your connection and retry.</p>
          <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="primary" onClick={retryAllFailed} icon={<RotateCcw className="size-4" aria-hidden />}>
              Retry failed uploads
            </Button>
            {doneCount > 0 && (
              <Button variant="outline" onClick={finishWithSuccesses}>
                Finish with {doneCount} uploaded
              </Button>
            )}
          </div>
        </div>
      )}

      {phase !== "uploading" && (
        <div className="flex flex-col items-center gap-3">
          <Button type="submit" variant="gold" size="lg" className="w-full sm:w-auto" disabled={readyCount === 0} icon={<Upload className="size-5" aria-hidden />} data-testid="start-upload">
            {readyCount > 0 ? `${simulated ? "Simulate upload of" : "Upload"} ${readyCount} file${readyCount === 1 ? "" : "s"}` : "Add files to upload"}
          </Button>
          <p className="flex max-w-md items-start gap-2 text-center text-xs text-ink-soft">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Files go straight into {wedding.bride.firstName} &amp; {wedding.groom.firstName}&apos;s private Google Drive. Only the couple can see them.
          </p>
        </div>
      )}
    </form>
  );
}
