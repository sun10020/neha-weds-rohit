import { Film, PlayCircle } from "lucide-react";
import { wedding } from "@/config/wedding";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryClient } from "./GalleryClient";
import { T } from "@/i18n/T";

function VideoBlock() {
  const video = wedding.gallery.video;
  return (
    <ScrollReveal className="mx-auto mt-20 max-w-4xl">
      <div className="paper gold-frame relative overflow-hidden rounded-[2rem] p-3 shadow-[var(--shadow-soft)]">
        <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-sand">
          {video.kind === "youtube" && (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0`}
              title={video.title}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
          {video.kind === "file" && (
            <video
              className="absolute inset-0 h-full w-full object-cover"
              src={video.src}
              poster={video.poster?.src}
              controls
              preload="metadata"
              playsInline
            >
              Your browser does not support embedded videos.
            </video>
          )}
          {video.kind === "none" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#fbefe8,#efe1c8)] p-6 text-center">
              <FloralCorner corner="top-left" className="absolute -left-4 -top-4 w-28 sm:w-40" />
              <FloralCorner corner="bottom-right" className="absolute -bottom-4 -right-4 w-28 sm:w-40" />
              <PlayCircle className="size-16 text-gold sm:size-20" strokeWidth={1.2} aria-hidden />
              <p className="mt-4 font-serif text-3xl text-ink-dark sm:text-4xl"><T>{video.title}</T></p>
              <p className="mt-2 max-w-md font-serif text-lg italic text-ink-soft"><T>{video.description}</T></p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ivory/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink-soft">
                <Film className="size-3.5" aria-hidden /> <T>Video placeholder</T>
              </span>
            </div>
          )}
        </div>
        {video.kind !== "none" && (
          <div className="px-3 pb-2 pt-4 text-center">
            <p className="font-serif text-2xl text-ink-dark"><T>{video.title}</T></p>
            <p className="font-serif text-lg italic text-ink-soft"><T>{video.description}</T></p>
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}

export function GallerySection() {
  const { gallery } = wedding;
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="section paper-sand overflow-hidden">
      <div className="container-narrow">
        <SectionHeading id="gallery-title" eyebrow={wedding.sections.gallery.eyebrow} title={gallery.title} subtitle={gallery.subtitle} />
        <GalleryClient images={gallery.images} />
        <VideoBlock />
      </div>
    </section>
  );
}
