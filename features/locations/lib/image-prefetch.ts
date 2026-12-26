export const LOCATION_CARD_IMAGE_SIZES =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw";

const pendingImagePrefetches = new Map<string, HTMLImageElement>();
const completedImagePrefetches = new Set<string>();

export function prefetchLocationImage(src: string) {
  if (completedImagePrefetches.has(src) || pendingImagePrefetches.has(src)) return;

  const image = new window.Image();
  pendingImagePrefetches.set(src, image);
  image.addEventListener(
    "load",
    () => {
      pendingImagePrefetches.delete(src);
      completedImagePrefetches.add(src);
    },
    { once: true },
  );
  image.addEventListener(
    "error",
    () => pendingImagePrefetches.delete(src),
    { once: true },
  );
  image.decoding = "async";
  image.fetchPriority = "auto";
  image.src = src;
}
