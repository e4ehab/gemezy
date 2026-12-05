import Link from "next/link";
import { ArrowRightIcon, CompassIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { GuestLocationHeader } from "@/features/locations/components/guest-location-header";
import { PublicLocationActions } from "@/features/locations/components/public-location-actions";
import { PublicLocationCreator } from "@/features/locations/components/public-location-creator";
import { PublicLocationGallery } from "@/features/locations/components/public-location-gallery";
import { PublicLocationMap } from "@/features/locations/components/public-location-map";
import { getPublicLocationSharePath } from "@/features/locations/utils";
import type { PublicLocation } from "@/features/locations/server/public-location";

export function PublicLocationView({
  location,
  isAuthenticated,
  isOwner,
}: {
  location: PublicLocation;
  isAuthenticated: boolean;
  isOwner: boolean;
}) {
  const locationUrl = getPublicLocationSharePath(location.locationName);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <GuestLocationHeader isAuthenticated={isAuthenticated} />
      <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pt-9 lg:px-8 lg:pt-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <article className="min-w-0 space-y-6 sm:space-y-8">
            <PublicLocationGallery location={location} />

            <div className="flex flex-col gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <PublicLocationCreator creator={location.user} />
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
                A place worth remembering
              </p>
            </div>

            <section className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  Shared location
                </p>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                  {location.name}
                </h1>
              </div>

              {location.description && (
                <p className="max-w-3xl whitespace-pre-wrap text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  {location.description}
                </p>
              )}

              {location.tags.length > 0 && (
                <ul aria-label="Location tags" className="flex flex-wrap gap-2 pt-1">
                  {location.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary"
                    >
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}
            </section>

          </article>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <h2 className="mb-4 text-sm font-semibold">Make this place yours</h2>
              <PublicLocationActions
                isAuthenticated={isAuthenticated}
                isOwner={isOwner}
                publicId={location.publicId}
                creatorId={location.user.publicId}
                creatorName={location.user.name}
                locationName={location.name}
                locationUrl={locationUrl}
              />
            </section>
            <PublicLocationMap
              name={location.name}
              address={location.address}
              mapsUrl={location.mapsUrl}
            />
          </aside>
        </div>

        {!isAuthenticated && (
          <section className="mt-8 rounded-2xl border border-border bg-card/70 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CompassIcon className="size-5" aria-hidden="true" />
              </span>
              <div className="space-y-2">
                <h2 className="text-lg font-semibold">Discover places worth sharing.</h2>
                <p className="text-sm leading-6 text-muted-foreground">
                  Join GemEzy to save favorite places, build collections, and discover
                  new locations. You can keep exploring without an account.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href={`/signup?callbackURL=${encodeURIComponent(locationUrl)}`}
                    className={buttonVariants({ size: "sm" })}
                  >
                    Create a free account
                    <ArrowRightIcon />
                  </Link>
                  <Link
                    href={`/login?callbackURL=${encodeURIComponent(locationUrl)}`}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        <footer className="mt-10 border-t border-border/70 pt-6 text-center text-xs text-muted-foreground">
          Shared with you through <span className="font-semibold text-foreground">GemEzy</span>
        </footer>
      </main>
    </div>
  );
}
