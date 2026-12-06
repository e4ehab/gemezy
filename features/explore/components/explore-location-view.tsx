import Link from "next/link";
import { ArrowLeftIcon, ArrowUpRightIcon, MapPinIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PublicLocationActions } from "@/features/locations/components/public-location-actions";
import { PublicLocationCreator } from "@/features/locations/components/public-location-creator";
import { PublicLocationGallery } from "@/features/locations/components/public-location-gallery";
import { ExploreLocationOverscroll } from "@/features/explore/components/explore-location-overscroll";
import { getGoogleMapsUrl } from "@/features/locations/utils";
import type { ExploreLocation } from "@/features/locations/server/explore-location";
import { cn } from "@/lib/utils";

export function ExploreLocationView({
  location,
  isOwner,
}: {
  location: ExploreLocation;
  isOwner: boolean;
}) {
  const creatorHref = `/friends/${encodeURIComponent(location.user.username)}`;
  const mapsUrl = getGoogleMapsUrl(location.mapsUrl);
  const savedDate = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
  }).format(location.createdAt);

  return (
    <main className="min-h-screen w-full overflow-x-clip">
      <ExploreLocationOverscroll />
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header className="mb-6 space-y-2 sm:mb-8">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPinIcon className="size-5" aria-hidden="true" />
              </div>
              <h1 className="min-w-0 wrap-break-word text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                {location.name}
              </h1>
            </div>
            <Link
              href="/explore"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "shrink-0",
              )}
            >
              <ArrowLeftIcon aria-hidden="true" />
              <span className="hidden sm:inline">Explore</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>

          {location.address && (
            <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground sm:text-base">
              <MapPinIcon
                className="mt-1 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="min-w-0 wrap-break-word">{location.address}</span>
            </p>
          )}
        </header>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-6 sm:space-y-8">
            <PublicLocationGallery location={location} />

            <Link
              href={creatorHref}
              aria-label={`View ${location.user.name}'s profile and public locations`}
              className="inline-flex max-w-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <PublicLocationCreator creator={location.user} />
            </Link>

            <section className="space-y-4">
              {location.tags.length > 0 && (
                <ul aria-label="Location tags" className="flex flex-wrap gap-2">
                  {location.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary sm:text-sm"
                    >
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}

              {location.description && (
                <div className="max-w-3xl">
                  <h2 className="mb-2 text-sm font-semibold sm:text-base">
                    About this place
                  </h2>
                  <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-muted-foreground sm:text-base">
                    {location.description}
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-card px-4 sm:px-5">
              <div className="flex min-h-14 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPinIcon className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Saved on</p>
                  <p className="text-sm font-medium">{savedDate}</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-5 lg:sticky lg:top-6">
            <section className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <h2 className="text-sm font-semibold">Location actions</h2>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "min-h-12 w-full justify-center gap-2 shadow-sm shadow-primary/15",
                )}
              >
                <MapPinIcon className="size-4" aria-hidden="true" />
                Open in Google Maps
                <ArrowUpRightIcon
                  className="ml-auto size-4"
                  aria-hidden="true"
                />
              </a>
              <PublicLocationActions
                isOwner={isOwner}
                publicId={location.publicId}
                creatorId={location.user.publicId}
                creatorName={location.user.name}
                locationName={location.name}
                mapsUrl={location.mapsUrl}
                showCreatorConnection={false}
                showCollectionLinks={false}
              />
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
