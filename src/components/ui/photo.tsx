import { photos, type Photo as PhotoData } from "@/content/photos.generated";
import { cn } from "@/lib/cn";

export function getPhoto(stem: string): PhotoData {
  const photo = photos[stem];
  if (!photo) throw new Error(`Photo "${stem}" is not in the cleared set. Run npm run sync or pick another photo.`);
  return photo;
}

const srcset = (...entries: [string | undefined, number][]) =>
  entries
    .filter(([url]) => url)
    .map(([url, width]) => `${url} ${width}w`)
    .join(", ");

type PhotoProps = {
  stem: string;
  /** How wide the image is laid out, as a CSS sizes value. */
  sizes: string;
  alt?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
};

/**
 * Serves the kit's pre-sized AVIF and WebP files. The largest candidate is the original JPEG, so the
 * browser never receives more pixels than the photo has. Layouts must keep it at or under that width.
 */
export function Photo({ stem, sizes, alt, priority, className, imgClassName }: PhotoProps) {
  const photo = getPhoto(stem);
  const small = Math.min(400, photo.width);
  const large = Math.min(800, photo.width);
  return (
    <picture className={cn("block", className)}>
      <source type="image/avif" sizes={sizes} srcSet={srcset([photo.avif400, small], [photo.avif800, large])} />
      <img
        src={photo.src}
        srcSet={srcset([photo.webp400, small], [photo.webp800, large], [photo.src, photo.width])}
        sizes={sizes}
        width={photo.width}
        height={photo.height}
        alt={alt ?? photo.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={cn("size-full object-cover", imgClassName)}
      />
    </picture>
  );
}
