"use client";

import { Camera, CloudUpload, Film, ImagePlus } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { wedding } from "@/config/wedding";
import { cn } from "@/lib/utils";
import { ALL_ACCEPT, PHOTO_ACCEPT, SUPPORTED_LABEL, VIDEO_ACCEPT } from "@/lib/upload-validation";

interface FileDropzoneProps {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

/** Drag-and-drop area plus phone-friendly pickers for photos and videos. */
export function FileDropzone({ onFiles, disabled }: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const anyInput = useRef<HTMLInputElement>(null);

  const take = (list: FileList | null, input?: HTMLInputElement | null) => {
    if (list && list.length) onFiles(Array.from(list));
    // Allow picking the same file again after removing it.
    if (input) input.value = "";
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) take(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "relative rounded-[1.75rem] border-2 border-dashed p-6 text-center transition-all sm:p-10",
        dragging ? "scale-[1.01] border-olive bg-olive/10" : "border-gold/60 bg-ivory/70",
        disabled && "pointer-events-none opacity-60",
      )}
      data-testid="dropzone"
    >
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-gold/15 text-gold-dark">
        <CloudUpload className="size-8" aria-hidden />
      </div>
      <p className="mt-4 font-serif text-2xl text-ink-dark sm:text-3xl">
        <span className="hidden sm:inline">Drag &amp; drop your photos and videos here</span>
        <span className="sm:hidden">Choose photos &amp; videos from your phone</span>
      </p>
      <p className="mt-1 text-sm text-ink-soft">
        {SUPPORTED_LABEL} · photos up to {wedding.uploads.maxPhotoSizeMB} MB · videos up to{" "}
        {wedding.uploads.maxVideoSizeMB >= 1024 ? `${wedding.uploads.maxVideoSizeMB / 1024} GB` : `${wedding.uploads.maxVideoSizeMB} MB`}
      </p>

      <div className="mt-6 grid gap-3 sm:flex sm:justify-center">
        <button
          type="button"
          onClick={() => photoInput.current?.click()}
          disabled={disabled}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-olive px-6 font-bold text-ivory shadow-sm transition hover:bg-olive-dark"
        >
          <ImagePlus className="size-5" aria-hidden /> Add Photos
        </button>
        <button
          type="button"
          onClick={() => videoInput.current?.click()}
          disabled={disabled}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#8e5a4f] px-6 font-bold text-ivory shadow-sm transition hover:brightness-110"
        >
          <Film className="size-5" aria-hidden /> Add Videos
        </button>
        <button
          type="button"
          onClick={() => anyInput.current?.click()}
          disabled={disabled}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-gold/60 bg-ivory px-6 font-bold text-ink-dark transition hover:bg-sand"
        >
          <Camera className="size-5" aria-hidden /> Browse All
        </button>
      </div>

      <input ref={photoInput} type="file" accept={PHOTO_ACCEPT} multiple hidden onChange={(e) => take(e.target.files, e.target)} data-testid="photo-input" aria-label="Choose photos" />
      <input ref={videoInput} type="file" accept={VIDEO_ACCEPT} multiple hidden onChange={(e) => take(e.target.files, e.target)} data-testid="video-input" aria-label="Choose videos" />
      <input ref={anyInput} type="file" accept={ALL_ACCEPT} multiple hidden onChange={(e) => take(e.target.files, e.target)} data-testid="any-input" aria-label="Choose photos or videos" />
    </div>
  );
}
