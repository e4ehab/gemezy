"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LOCATIONS_PAGE_SIZE } from "@/features/locations/params";
import { prefetchLocationCardImage } from "@/features/locations/lib/image-prefetch";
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
          const image = location.images?.[0];
          if (image) prefetchLocationCardImage(image);
        }
      })
      .catch((error: unknown) => {
        console.error("Could not prefetch location card images", error);
      });

    return () => {
      cancelled = true;
    };
  }, [queryClient, trpc]);

  return null;
}
