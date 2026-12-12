import Image from "next/image";
import { ImageIcon } from "lucide-react";
import type { ImageAsset } from "@/types/wedding";
import { cn } from "@/lib/utils";
import { T } from "@/i18n/T";

interface ImagePlaceholderProps {
  image: ImageAsset;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  /** Above-the-fold images: load eagerly with high priority. */
  eager?: boolean;
  fill?: boolean;
  showBadge?: boolean;
}

/**
 * Renders a configured image with next/image. While the asset is marked as a
 * placeholder, a small badge reminds the couple to replace it.
 */
export function ImagePlaceholder({
  image,
  className,
  imgClassName,
  sizes = "(max-width: 768px) 100vw, 50vw",
  eager,
  fill,
  showBadge = true,
}: ImagePlaceholderProps) {
  const isSvg = image.src.endsWith(".svg");
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        {...(fill ? { fill: true } : { width: image.width, height: image.height })}
        sizes={sizes}
        quality={85}
        unoptimized={isSvg}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className={cn("h-full w-full object-cover", imgClassName)}
      />
      {image.placeholder && showBadge && (
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-ivory/90 px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-ink-soft shadow-sm">
          <ImageIcon aria-hidden className="size-3" />
          <T>Photo placeholder</T>
        </span>
      )}
    </div>
  );
}
