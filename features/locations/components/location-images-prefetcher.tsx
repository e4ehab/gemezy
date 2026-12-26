"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LOCATIONS_PAGE_SIZE } from "@/features/locations/params";
import { prefetchLocationImage } from "@/features/locations/lib/image-prefetch";
import { useTRPC } from "@/trpc/client";

export function LocationImagesPrefetcher() {
  const queryClient = useQueryClient();
  const trpc = useTRPC();

  useEffect(() => {
    let cancelled = false;

    void queryClient
      .fetchQuery(
        trpc.locations.getMany.queryOptions({
          page: 1,
          search: "",
          visibility: "ALL",
          pageSize: LOCATIONS_PAGE_SIZE,
        }),
      )
      .then(({ items }) => {
        if (cancelled) return;
        for (const location of items) {
          for (const image of location.images ?? []) {
            if (image) prefetchLocationImage(image);
          }
        }
      })
      .catch((error: unknown) => {
        console.error("Could not prefetch first-page location images", error);
      });

    return () => {
      cancelled = true;
    };
  }, [queryClient, trpc]);

  return null;
}
