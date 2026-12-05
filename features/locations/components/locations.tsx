"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@/trpc/routers/_app";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getGoogleMapsUrl,
  getLocationSharePath,
  getPublicLocationSharePath,
} from "@/features/locations/utils";
import {
  LOCATION_VISIBILITY_FILTERS,
  type LocationVisibilityFilter,
} from "@/features/locations/constants";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  ArrowUpRightIcon,
  CopyIcon,
  Birdhouse,
  LayoutGridIcon,
  ListIcon,
  MapPinIcon,
  MessageCircleIcon,
  PlusIcon,
} from "lucide-react";

type SavedLocation =
  inferRouterOutputs<AppRouter>["locations"]["getMany"]["items"][number];

const visibilityLabels: Record<LocationVisibilityFilter, string> = {
  ALL: "All locations",
  PRIVATE: "Private",
  FRIENDS_ONLY: "Friends only",
  PUBLIC: "Public",
};
const visibilityOptions = LOCATION_VISIBILITY_FILTERS.map((value) => ({
  value,
  label: visibilityLabels[value],
}));

function isLocationVisibilityFilter(
  value: string | null,
): value is LocationVisibilityFilter {
  return value !== null && LOCATION_VISIBILITY_FILTERS.some((option) => option === value);
}

export function Locations({
  locations,
  searchQuery,
  visibility,
  onVisibilityChange,
  page,
  totalPages,
  hasNextPage,
  hasPreviousPage,
  isFetching,
  onPageChange,
}: {
  locations: SavedLocation[];
  searchQuery: string;
  visibility: LocationVisibilityFilter;
  onVisibilityChange: (visibility: LocationVisibilityFilter) => void;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}) {
  const isMobile = useIsMobile();
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const hasFilters = Boolean(searchQuery) || visibility !== "ALL";
  const visibilityLabel = visibilityLabels[visibility];

  const copyLocationId = async (publicId: string) => {
    try {
      await navigator.clipboard.writeText(publicId);
      toast.success("Location ID copied");
    } catch {
      toast.error("Could not copy the location ID");
    }
  };

  const shareLocationOnWhatsApp = (location: (typeof locations)[number]) => {
    if (location.visibility === "PRIVATE") {
      toast.info("Make this location public or friends only before sharing");
      return;
    }
    const locationUrl = new URL(
      location.shareSlug
        ? getPublicLocationSharePath(location.shareSlug)
        : getLocationSharePath(location.shareId),
      window.location.origin,
    ).toString();
    const mapsUrl = getGoogleMapsUrl(location.mapsUrl);
    const message = `Check out ${location.name}\n${locationUrl}\nOpen in Google Maps: ${mapsUrl}`;
    try {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } catch {
      toast.error("Could not open WhatsApp to share this location");
    }
  };

  const viewControls = (
    <div className="mb-5 flex flex-wrap items-center justify-end gap-2">
      <Select
        value={visibility}
        onValueChange={(value) => {
          if (isLocationVisibilityFilter(value)) onVisibilityChange(value);
        }}
      >
        <SelectTrigger
          className="h-9 min-w-40"
          aria-label="Filter locations by visibility"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {visibilityOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div
        role="group"
        aria-label="Location view"
        className="flex items-center gap-1"
      >
        <Button
          type="button"
          size="icon"
          variant={viewMode === "cards" ? "secondary" : "outline"}
          aria-label="Card view"
          aria-pressed={viewMode === "cards"}
          title="Card view"
          onClick={() => setViewMode("cards")}
        >
          <LayoutGridIcon />
        </Button>
        <Button
          type="button"
          size="icon"
          variant={viewMode === "list" ? "secondary" : "outline"}
          aria-label="List view"
          aria-pressed={viewMode === "list"}
          title="List view"
          onClick={() => setViewMode("list")}
        >
          <ListIcon />
        </Button>
      </div>
    </div>
  );

  if (locations.length === 0) {
    return (
      <>
        {viewControls}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/60 py-16 text-center">
          <Birdhouse className="mb-3 size-10 text-primary/70" />
          <p className="text-lg font-medium text-muted-foreground">
            {hasFilters ? "No matching locations" : "No locations yet"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery
              ? "Try another name, location ID, or tag."
              : visibility !== "ALL"
                ? `No ${visibilityLabel.toLowerCase()} to show.`
                : "Save a place to start building your collection."}
          </p>
          {!hasFilters && (
            <Link href="/locations/new" className={cn(buttonVariants(), "mt-5")}>
              <PlusIcon />
              Add your first location
            </Link>
          )}
        </div>
      </>
    );
  }

  return (
    <>
    {viewControls}
    <div className={viewMode === "cards" ? "grid grid-cols-1 gap-4 pb-6 sm:auto-rows-fr sm:grid-cols-2 sm:gap-6 sm:pb-8 lg:grid-cols-3 xl:grid-cols-4" : "flex flex-col gap-3 pb-6"}>
      {locations.map((location) => {
        const images = location.images ?? [];

        return (
        <article
          key={location.id}
          className={cn(
            "group flex overflow-hidden rounded-2xl border border-sidebar-border bg-sidebar shadow-sm transition-all duration-300 hover:border-sidebar-accent/40 hover:shadow-xl",
            viewMode === "cards" ? "h-full flex-col" : "flex-row flex-wrap items-center gap-3 p-3",
          )}
        >
          <Link
            href={`/locations/${encodeURIComponent(location.slug)}`}
            className={cn(
              "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              viewMode === "cards" ? "rounded-t-2xl" : "shrink-0 rounded-xl",
            )}
            aria-label={`View ${location.name}`}
          >
            <div className={cn(
              "relative flex items-center justify-center overflow-hidden bg-linear-to-br from-primary/20 via-sidebar-accent/15 to-muted",
              viewMode === "cards" ? "h-48 w-full shrink-0" : "size-20 sm:size-24",
            )}>
              {images[0] ? (
                <Image
                  src={images[0]}
                  alt={location.name}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  style={{
                    objectPosition: `${location.imagePositionX}% ${location.imagePositionY}%`,
                  }}
                />
              ) : (
                <>
                  <div className="absolute inset-0 opacity-35 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[28px_28px]" />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 400 180"
                    className="absolute inset-0 size-full text-primary/30"
                    fill="none"
                    preserveAspectRatio="xMidYMid slice"
                  >
                    <path d="M-20 132C58 116 62 48 142 58s84 94 160 69 87-82 137-76" stroke="currentColor" strokeWidth="12" />
                    <path d="M-20 132C58 116 62 48 142 58s84 94 160 69 87-82 137-76" stroke="var(--sidebar)" strokeDasharray="3 9" strokeLinecap="round" strokeWidth="2" />
                    <path d="M66 190c8-38 38-42 39-80s-26-56-18-117M285 190c-20-40-10-68 14-91s52-26 67-99" stroke="currentColor" strokeOpacity=".55" strokeWidth="3" />
                  </svg>
                  <div className="relative flex size-14 items-center justify-center rounded-2xl border border-white/60 bg-background/85 text-primary shadow-lg backdrop-blur transition duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    <MapPinIcon className="size-7" />
                  </div>
                </>
              )}
            </div>
          </Link>

          <div className={cn(
            "grow space-y-3 p-4",
            viewMode === "list" && "min-w-0 flex-1 space-y-2 p-0",
          )}>
            <Link
              href={`/locations/${encodeURIComponent(location.slug)}`}
              className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center gap-2">
                <Birdhouse className="size-4 shrink-0 text-sidebar-accent" />
                <h2 className="line-clamp-1 text-lg font-semibold text-sidebar-foreground">
                  {location.name}
                </h2>
              </div>
            </Link>

            <p className="line-clamp-2 text-sm leading-5 text-sidebar-foreground/70">
              {location.description || location.address || "A saved place, ready for your next adventure."}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {location.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-sidebar-border bg-sidebar-accent/20 px-2 py-1 text-xs text-sidebar-foreground/80"
                >
                  #{tag}
                </span>
              ))}
              {location.tags.length > 3 && (
                <span className="rounded-md border border-sidebar-border bg-sidebar-accent/20 px-2 py-1 text-xs text-sidebar-foreground/60">
                  +{location.tags.length - 3}
                </span>
              )}
            </div>
          </div>

          <footer className={cn(
            "flex shrink-0 flex-wrap items-center justify-between gap-2 text-sm",
            viewMode === "cards" ? "px-4 pb-4 sm:flex-nowrap" : "w-full sm:w-auto sm:justify-end",
          )}>
            <div className="flex min-w-0 items-center gap-1">
              <span className="truncate font-mono text-xs text-sidebar-foreground/50">
                {location.publicId}
              </span>
              <Button
                type="button"
                variant="ghost"
                size={isMobile ? "icon-lg" : "icon-xs"}
                className={cn(
                  "shrink-0 text-sidebar-foreground/50 hover:text-sidebar-foreground",
                  isMobile && "size-11",
                )}
                title="Copy location ID"
                aria-label={`Copy location ID ${location.publicId}`}
                onClick={() => copyLocationId(location.publicId)}
              >
                <CopyIcon />
              </Button>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={getGoogleMapsUrl(location.mapsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "rounded-sm text-sidebar-foreground/60 outline-none transition-colors hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  isMobile && "flex size-11 items-center justify-center",
                )}
                aria-label={`Open ${location.name} in Google Maps`}
                title="Open in Google Maps"
              >
                <MapPinIcon className="size-4" />
              </a>
              <Button
                type="button"
                variant="ghost"
                size={isMobile ? "icon-lg" : "icon-xs"}
                className={cn(
                  "text-sidebar-foreground/60 hover:text-sidebar-foreground",
                  isMobile && "size-11",
                )}
                title="Share via WhatsApp"
                aria-label={`Share ${location.name} via WhatsApp`}
                onClick={() => shareLocationOnWhatsApp(location)}
              >
                <MessageCircleIcon />
              </Button>
              <Link
                href={`/locations/${encodeURIComponent(location.slug)}`}
                className="flex min-h-11 items-center gap-1 font-medium text-sidebar-accent transition-colors duration-300 group-hover:text-cyan-700 group-focus-within:text-cyan-700 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
              >
                View
                <ArrowUpRightIcon className="size-4" />
              </Link>
            </div>
          </footer>
        </article>
        );
      })}
    </div>
    <nav
      aria-label="Location pages"
      className="flex items-center justify-between gap-3 border-t border-border py-4"
    >
      <p className="text-sm text-muted-foreground">
        Page {page} of {totalPages || 1}
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={!hasPreviousPage || isFetching}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!hasNextPage || isFetching}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
    </>
  );
}
