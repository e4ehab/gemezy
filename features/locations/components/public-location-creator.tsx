import Image from "next/image";
import { UserRoundIcon } from "lucide-react";
import type { ExploreLocation } from "@/features/locations/server/explore-location";

export function PublicLocationCreator({
  creator,
}: {
  creator: ExploreLocation["user"];
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-primary">
        {creator.image ? (
          <Image
            src={creator.image}
            alt=""
            fill
            unoptimized
            sizes="44px"
            className="object-cover"
          />
        ) : (
          <UserRoundIcon className="size-5" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">Shared by</p>
        <p className="truncate text-sm font-semibold">{creator.name}</p>
      </div>
    </div>
  );
}
