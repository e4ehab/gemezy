"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type Dispatch, type SetStateAction } from "react";
import { MapPinIcon, SearchIcon, UsersRoundIcon } from "lucide-react";
import {
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandResponsiveDialog,
} from "@/components/ui/command";
import { useTRPC } from "@/trpc/client";
import { LOCATION_PUBLIC_ID_PATTERN } from "@/features/locations/constants";
import {
  USERNAME_MAX_LENGTH,
  USERNAME_PATTERN,
} from "@/features/auth/username";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ExploreSearch } from "@/features/explore/components/explore-search";

interface Props {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

function matchesSearch(value: string | null | undefined, query: string) {
  return Boolean(value?.toLowerCase().includes(query));
}

export const DashboardCommand = ({ open, setOpen }: Props) => {
  const router = useRouter();
  const trpc = useTRPC();
  const [search, setSearch] = useState("");
  const locationsQuery = useQuery({
    ...trpc.locations.getMany.queryOptions(),
    enabled: open,
  });
  const normalizedSearch = search.trim().toLowerCase().replace(/^#/, "");
  const normalizedUsernameSearch = normalizedSearch.replace(/^@/, "");
  const exploreLocationsQuery = useQuery({
    ...trpc.explore.searchPublic.queryOptions({
      search: normalizedUsernameSearch,
    }),
    enabled: open && normalizedSearch.length > 0,
  });
  const canSearchUsers =
    normalizedUsernameSearch.length <= USERNAME_MAX_LENGTH &&
    USERNAME_PATTERN.test(normalizedUsernameSearch);
  const usersQuery = useQuery({
    ...trpc.friends.searchUsers.queryOptions({
      search: normalizedUsernameSearch,
    }),
    enabled: open && canSearchUsers,
    retry: false,
  });
  const locations = locationsQuery.data?.items ?? [];
  const users = usersQuery.data ?? [];
  const ownedLocationIds = new Set(locations.map((location) => location.publicId));
  const exploreLocations = (exploreLocationsQuery.data ?? []).filter(
    (location) => !ownedLocationIds.has(location.publicId),
  );
  const isLocationId = LOCATION_PUBLIC_ID_PATTERN.test(search.trim());
  const matchingLocations = locations.filter((location) => {
    if (!normalizedSearch) return true;
    return [
      location.name,
      location.locationName,
      location.publicId,
      ...location.tags,
    ].some((value) => matchesSearch(value, normalizedSearch));
  });
  const isPending =
    locationsQuery.isPending ||
    (canSearchUsers && open && usersQuery.isPending) ||
    (normalizedSearch.length > 0 && exploreLocationsQuery.isPending);
  const isError =
    locationsQuery.isError ||
    (canSearchUsers && usersQuery.isError) ||
    exploreLocationsQuery.isError;
  const hasResults =
    matchingLocations.length > 0 ||
    exploreLocations.length > 0 ||
    users.length > 0;

  return (
    <CommandResponsiveDialog
      open={open}
      onOpenChange={setOpen}
      shouldFilter={false}
      title="Search usernames and locations"
      description="Search by username to open a profile, view public locations, and send a friend request."
    >
      <CommandInput
        value={search}
        onValueChange={setSearch}
        placeholder="Search @username or locations..."
      />
      <CommandList>
        {isPending && (
          <div className="px-4 py-6 text-center text-sm text-muted-foreground">
            Searching users and locations...
          </div>
        )}
        {isError && (
          <div className="px-4 py-6 text-center text-sm text-destructive">
            Could not load search results. Close this and try again.
          </div>
        )}
        {!isPending && !isError && (
          <>
            {users.length > 0 && (
              <CommandGroup heading="Users">
                {users.map((user) => (
                  <CommandItem
                    key={user.username}
                    value={`${user.username} ${user.name}`}
                    onSelect={() => {
                      setSearch(`@${user.username}`);
                      setOpen(false);
                      router.push(
                        user.isSelf
                          ? "/locations"
                          : `/friends/${encodeURIComponent(user.username)}`,
                      );
                    }}
                    className="items-start gap-3 px-3 py-3"
                  >
                    <Avatar className="mt-0.5 size-9">
                      <AvatarImage src={user.image ?? undefined} alt="" />
                      <AvatarFallback>
                        {user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {user.isSelf ? "My Profile" : user.name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        @{user.username}
                      </span>
                    </span>
                    <UsersRoundIcon className="size-4 shrink-0 self-center text-muted-foreground" />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {matchingLocations.length > 0 || exploreLocations.length > 0 ? (
              <CommandGroup heading="Locations">
                {matchingLocations.map((location) => (
                  <CommandItem
                    key={location.publicId}
                    value={`${location.name} ${location.locationName} ${location.publicId} ${location.tags.join(" ")}`}
                    onSelect={() => {
                      setOpen(false);
                      router.push(`/locations/${encodeURIComponent(location.slug)}`);
                    }}
                    className="gap-3 px-3 py-3"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <MapPinIcon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{location.name}</span>
                      <span className="mt-0.5 block truncate font-mono text-xs text-muted-foreground">
                        {location.publicId}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      My locations
                    </span>
                  </CommandItem>
                ))}
                <ExploreSearch
                  locations={exploreLocations}
                  onSelect={(href) => {
                    setOpen(false);
                    router.push(href);
                  }}
                />
              </CommandGroup>
            ) : null}
            {normalizedSearch.length > 0 && (
              <CommandGroup heading="Explore">
                <CommandItem
                  value={`search all Explore places ${normalizedSearch}`}
                  onSelect={() => {
                    setOpen(false);
                    router.push(
                      `/explore?search=${encodeURIComponent(search.trim())}`,
                    );
                  }}
                  className="gap-3 px-3 py-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <SearchIcon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    See all Explore results for “{search.trim()}”
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    Explore
                  </span>
                </CommandItem>
              </CommandGroup>
            )}
            {!hasResults && (
              <CommandEmpty>
                {isLocationId
                  ? "No location matches this ID."
                  : locations.length === 0
                    ? "No matching users or locations yet."
                    : "No matching users or locations."}
              </CommandEmpty>
            )}
          </>
        )}
      </CommandList>
    </CommandResponsiveDialog>
  );
};
