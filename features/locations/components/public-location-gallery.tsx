"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, MapPinIcon } from "lucide-react";
import type { ExploreLocation } from "@/features/locations/server/explore-location";

export function PublicLocationGallery({
  location,
}: {
  location: Pick<
    ExploreLocation,
    "name" | "images" | "imagePositionX" | "imagePositionY"
  >;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const images = location.images;
  const activeImage = images[activeIndex];

  return (
    <section aria-label="Location photos" className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted sm:aspect-[16/10] sm:rounded-3xl">
        {activeImage ? (
          <Image
            src={activeImage}
            alt={`${location.name} photo ${activeIndex + 1}`}
            fill
            unoptimized
            priority={activeIndex === 0}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 70vw, 900px"
            className="object-cover"
            style={{
              objectPosition: `${location.imagePositionX}% ${location.imagePositionY}%`,
            }}
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-linear-to-br from-primary/20 via-accent/20 to-muted">
            <MapPinIcon className="size-12 text-primary/80" aria-hidden="true" />
            <span className="sr-only">No location photos available</span>
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((index) => (index - 1 + images.length) % images.length)
              }
              aria-label="Show previous photo"
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur transition hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((index) => (index + 1) % images.length)}
              aria-label="Show next photo"
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur transition hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronRightIcon className="size-5" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto py-1">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`relative size-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:size-20 ${
                activeIndex === index
                  ? "border-primary opacity-100"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
