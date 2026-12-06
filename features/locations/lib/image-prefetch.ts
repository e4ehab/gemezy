import { getImageProps } from "next/image";

export const LOCATION_CARD_IMAGE_SIZES =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw";

const pendingImagePrefetches = new Map<string, HTMLImageElement>();

export function prefetchLocationCardImage(src: string) {
  if (pendingImagePrefetches.has(src)) return;

  const { props } = getImageProps({
    src,
    alt: "",
    fill: true,
    sizes: LOCATION_CARD_IMAGE_SIZES,
  });
  const image = new window.Image();
  pendingImagePrefetches.set(src, image);
  const clearPrefetch = () => pendingImagePrefetches.delete(src);
  image.addEventListener("load", clearPrefetch, { once: true });
  image.addEventListener("error", clearPrefetch, { once: true });
  image.decoding = "async";
  image.fetchPriority = "low";
  image.sizes = props.sizes ?? "";
  image.srcset = props.srcSet ?? "";
  image.src = props.src;
}
