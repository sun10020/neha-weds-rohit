"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { wedding } from "@/config/wedding";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryImage } from "@/types/wedding";
import { cn } from "@/lib/utils";
import { T } from "@/i18n/T";

function GalleryImg({ image, sizes, className }: { image: GalleryImage; sizes: string; className?: string }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      unoptimized={image.src.endsWith(".svg")}
      loading="lazy"
      className={className}
    />
  );
}

function Lightbox({
  images,
  index,
  onClose,
  onNavigate,
}: {
  images: GalleryImage[];
  index: number;
  onClose: () => void;
  onNavigate: (next: number, dir: number) => void;
}) {
  const [direction, setDirection] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const image = images[index];

  const go = useCallback(
    (dir: number) => {
      setDirection(dir);
      onNavigate((index + dir + images.length) % images.length, dir);
    },
    [index, images.length, onNavigate],
  );

  useEffect(() => {
    closeRef.current?.focus();
    document.body.classList.add("scroll-locked");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("scroll-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
  };

  if (!image) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${images.length}: ${image.caption}`}
      className="fixed inset-0 z-[90] flex flex-col bg-[#1e1813]/95 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] text-ivory">
        <span className="text-sm font-bold tracking-[0.2em]" aria-live="polite">
          {index + 1} / {images.length}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="grid size-12 place-items-center rounded-full bg-ivory/10 transition hover:bg-ivory/20"
        >
          <X className="size-6" aria-hidden />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 sm:px-16" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.figure
            key={image.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 80, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction * -80, scale: 0.97 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={onDragEnd}
            className="flex max-h-full w-full max-w-5xl cursor-grab flex-col items-center active:cursor-grabbing"
          >
            <GalleryImg
              image={image}
              sizes="100vw"
              className="pointer-events-none max-h-[72dvh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
            />
            <figcaption className="mt-4 text-center font-serif text-xl italic text-ivory/90"><T>{image.caption}</T></figcaption>
          </motion.figure>
        </AnimatePresence>

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photo"
          className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-ivory/15 text-ivory transition hover:bg-ivory/30 sm:left-4"
        >
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photo"
          className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-ivory/15 text-ivory transition hover:bg-ivory/30 sm:right-4"
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>

      <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3" onClick={(e) => e.stopPropagation()}>
        {images.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => {
              setDirection(i > index ? 1 : -1);
              onNavigate(i, i > index ? 1 : -1);
            }}
            aria-label={`Show photo ${i + 1}`}
            aria-current={i === index}
            className={cn(
              "relative h-12 w-10 shrink-0 overflow-hidden rounded-md border-2 transition",
              i === index ? "border-gold opacity-100" : "border-transparent opacity-50 hover:opacity-80",
            )}
          >
            <GalleryImg image={img} sizes="48px" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export function GalleryClient({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const open = (i: number, el: HTMLElement) => {
    triggerRef.current = el;
    setOpenIndex(i);
  };
  const close = useCallback(() => {
    setOpenIndex(null);
    triggerRef.current?.focus();
  }, []);
  const navigate = useCallback((next: number) => setOpenIndex(next), []);

  const scrollTrack = (dir: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * Math.min(track.clientWidth * 0.8, 420), behavior: "smooth" });
  };

  return (
    <>
      {/* Carousel */}
      <div className="relative">
        <div className="mb-4 flex items-end justify-between gap-4 px-1">
          <p className="font-serif text-2xl italic text-ink"><T>{wedding.sections.gallery.carouselHint}</T></p>
          <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => scrollTrack(-1)} aria-label="Scroll photos left" className="grid size-11 place-items-center rounded-full border border-gold/50 bg-ivory text-gold-dark transition hover:bg-gold hover:text-ivory">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => scrollTrack(1)} aria-label="Scroll photos right" className="grid size-11 place-items-center rounded-full border border-gold/50 bg-ivory text-gold-dark transition hover:bg-gold hover:text-ivory">
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        </div>
        <div
          ref={trackRef}
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4"
          aria-label="Photo carousel"
          role="region"
          tabIndex={0}
        >
          {images.map((image, i) => (
            <button
              key={image.id}
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              className="group relative h-72 w-56 shrink-0 snap-center overflow-hidden rounded-t-full rounded-b-2xl border-4 border-ivory shadow-[var(--shadow-card)] sm:h-80 sm:w-64"
              aria-label={`Open photo: ${image.caption}`}
            >
              <GalleryImg image={image} sizes="256px" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#1e1813]/70 to-transparent px-4 pb-3 pt-10 text-left font-serif text-lg italic text-ivory">
                <T>{image.caption}</T>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Masonry */}
      <div className="mt-14 columns-2 gap-3 sm:gap-5 lg:columns-3">
        {images.map((image, i) => (
          <figure key={image.id} className="mb-3 break-inside-avoid sm:mb-5">
            <button
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              className="group relative block w-full overflow-hidden rounded-2xl border border-gold/25 bg-ivory p-1.5 shadow-[var(--shadow-card)]"
              aria-label={`View larger: ${image.caption}`}
            >
              <span className="block overflow-hidden rounded-xl">
                <GalleryImg
                  image={image}
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="h-auto w-full transition duration-700 group-hover:scale-[1.04]"
                />
              </span>
              <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-ivory/85 text-gold-dark opacity-0 shadow transition group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand className="size-4" aria-hidden />
              </span>
            </button>
            <figcaption className="mt-2 px-1 text-center font-serif text-base italic text-ink-soft sm:text-lg">
              <T>{image.caption}</T>
            </figcaption>
          </figure>
        ))}
      </div>

      <AnimatePresence>
        {openIndex !== null && (
          <Lightbox key="lightbox" images={images} index={openIndex} onClose={close} onNavigate={navigate} />
        )}
      </AnimatePresence>
    </>
  );
}
