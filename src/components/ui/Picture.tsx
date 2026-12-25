import type { CSSProperties } from "react";
import { cn } from "@/lib/format";
import { fallbackSrc, getImage, objectPosition, srcSet } from "@/lib/media";
import { PhotoPlaceholder } from "./PhotoPlaceholder";

type Props = {
  id: string | undefined;
  /** Shown as it is when there is no processed photo: one sent by the restaurateur from Locabey Editor. */
  src?: string | undefined;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Load right away without fetch-priority boost (hidden-until-hover images). */
  eager?: boolean;
  /** Caption for the tonal placeholder when the photo is missing, e.g. "Kafta Maison L". */
  placeholder?: string;
  style?: CSSProperties;
};

/** Pre-processed AVIF/WebP set with an LQIP backdrop and intrinsic dimensions (no CLS). */
export function Picture({
  id,
  src,
  alt,
  sizes,
  className,
  imgClassName,
  priority,
  eager,
  placeholder,
  style,
}: Props) {
  const img = id ? getImage(id) : null;
  if (!img && !src) return <PhotoPlaceholder label={placeholder ?? alt} className={className} />;
  const loading = {
    loading: priority || eager ? "eager" : "lazy",
    fetchPriority: priority ? "high" : "auto",
    decoding: priority ? "sync" : "async",
    className: cn("h-full w-full object-cover", imgClassName),
  } as const;
  if (!img) {
    return (
      <picture className={cn("block overflow-hidden bg-paper-deep", className)} style={style}>
        <img src={src} alt={alt} {...loading} />
      </picture>
    );
  }
  return (
    <picture className={cn("block overflow-hidden bg-paper-deep", className)} style={style}>
      <source type="image/avif" srcSet={srcSet(img.id, img.widths, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(img.id, img.widths, "webp")} sizes={sizes} />
      <img
        src={fallbackSrc(img)}
        alt={alt}
        width={img.w}
        height={img.h}
        {...loading}
        style={{
          objectPosition: objectPosition(img),
          backgroundImage: `url(${img.lqip})`,
          backgroundSize: "cover",
          backgroundPosition: objectPosition(img),
        }}
      />
    </picture>
  );
}
