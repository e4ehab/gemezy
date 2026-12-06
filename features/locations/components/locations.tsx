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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getGoogleMapsUrl } from "@/features/locations/utils";
import { shareGoogleMapsLocation } from "@/features/locations/share";
import { LOCATION_CARD_IMAGE_SIZES } from "@/features/locations/lib/image-prefetch";
import {
  LOCATION_VISIBILITY_FILTERS,
  type LocationVisibilityFilter,
} from "@/features/locations/constants";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  CopyIcon,
  Birdhouse,
  EllipsisIcon,
  LayoutGridIcon,
  ListIcon,
  MapPinIcon,
  PlusIcon,
  Share2Icon,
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

function LocationSummary({
  location,
  showIcon = false,
}: {
  location: SavedLocation;
  showIcon?: boolean;
}) {
  return (
    <div className="min-w-0">
      <Link
        href={`/locations/${encodeURIComponent(location.slug)}`}
        className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-center gap-2">
          {showIcon && <Birdhouse className="size-4 shrink-0 text-sidebar-accent" />}
          <h2 className="line-clamp-1 text-lg font-semibold text-sidebar-foreground">
            {location.name}
          </h2>
        </div>
      </Link>
      <p className="mt-1 line-clamp-2 text-sm leading-5 text-sidebar-foreground/70">
        {location.description || location.address || "A saved place, ready for your next adventure."}
      </p>
    </div>
  );
}

function LocationActions({
  location,
  isMobile,
  onCopyLocationId,
  onShareLocation,
}: {
  location: SavedLocation;
  isMobile: boolean;
  onCopyLocationId: (publicId: string) => void;
  onShareLocation: (location: SavedLocation) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background/90 text-muted-foreground shadow-sm outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          isMobile && "size-11",
        )}
        aria-label={`Actions for ${location.name}`}
        title={`Actions for ${location.name}`}
      >
        <EllipsisIcon className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={() => onShareLocation(location)}>
          <Share2Icon />
          Share location
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a
              href={getGoogleMapsUrl(location.mapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <MapPinIcon />
          Open in Google Maps
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onCopyLocationId(location.publicId)}>
          <CopyIcon />
          Copy location ID
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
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
  const firstImageIndex = locations.findIndex((location) => Boolean(location.images?.[0]));

  const copyLocationId = async (publicId: string) => {
    try {
      await navigator.clipboard.writeText(publicId);
      toast.success("Location ID copied");
    } catch {
      toast.error("Could not copy the location ID");
    }
  };

  const shareLocation = async (location: (typeof locations)[number]) => {
    if (location.visibility === "PRIVATE") {
      toast.info("Make this location public or friends only before sharing");
      return;
    }
    try {
      await shareGoogleMapsLocation(location.name, location.mapsUrl);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not share this location");
    }
  };

  const viewControls = (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <header className="space-y-1">
        <p className="text-sm font-medium text-primary">
          My Locations
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-end gap-2">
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
      <div
        className={
          viewMode === "cards"
            ? "grid grid-cols-1 gap-4 pb-6 sm:auto-rows-fr sm:grid-cols-2 sm:gap-6 sm:pb-8 lg:grid-cols-3 xl:grid-cols-4"
            : "hidden"
        }
      >
        {locations.map((location, index) => {
          const images = location.images ?? [];

          return (
            <article
              key={location.id}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sidebar-border bg-sidebar shadow-sm transition-all duration-300 hover:border-sidebar-accent/40 hover:shadow-xl"
            >
              <Link
                href={`/locations/${encodeURIComponent(location.slug)}`}
                className="rounded-t-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                aria-label={`Open details for ${location.name}`}
              >
                <div className="relative flex h-32 w-full shrink-0 items-center justify-center overflow-hidden bg-linear-to-br from-primary/20 via-sidebar-accent/15 to-muted sm:h-40">
                  {images[0] ? (
                    <Image
                      src={images[0]}
                      alt={location.name}
                      fill
                      preload={index === firstImageIndex}
                      sizes={LOCATION_CARD_IMAGE_SIZES}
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

              <div className="grow p-3 sm:p-4">
                <LocationSummary location={location} showIcon />
              </div>

              <div className="absolute right-2 top-2 z-10">
                <LocationActions
                  location={location}
                  isMobile={isMobile}
                  onCopyLocationId={copyLocationId}
                  onShareLocation={shareLocation}
                />
              </div>
            </article>
          );
        })}
      </div>
      {viewMode === "list" && (
        <div className="flex flex-col gap-3 pb-6">
          {locations.map((location) => (
            <article
              key={location.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-sidebar-border bg-sidebar p-3 shadow-sm transition-colors hover:border-sidebar-accent/40 sm:p-4"
            >
              <LocationSummary location={location} />
              <LocationActions
                location={location}
                isMobile={isMobile}
                onCopyLocationId={copyLocationId}
                onShareLocation={shareLocation}
              />
            </article>
          ))}
        </div>
      )}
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
