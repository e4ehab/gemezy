"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BookmarkIcon,
  BookmarkCheckIcon,
  LoaderCircleIcon,
  Share2Icon,
  UserPlusIcon,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { useSendFriendRequest } from "@/features/friends/hooks/use-friends";
import { useSetCollectionSaved } from "@/features/collections/hooks/use-collections";
import { useTRPC } from "@/trpc/client";
import { cn } from "@/lib/utils";
import { shareGoogleMapsLocation } from "@/features/locations/share";

export function PublicLocationActions({
  isOwner,
  publicId,
  creatorId,
  creatorName,
  locationName,
  mapsUrl,
  showCreatorConnection = true,
  showCollectionLinks = true,
}: {
  isOwner: boolean;
  publicId: string;
  creatorId: string;
  creatorName: string;
  locationName: string;
  mapsUrl: string;
  showCreatorConnection?: boolean;
  showCollectionLinks?: boolean;
}) {
  const trpc = useTRPC();
  const savedQuery = useQuery(trpc.collections.getSavedIds.queryOptions());
  const setSaved = useSetCollectionSaved();
  const sendFriendRequest = useSendFriendRequest();

  const isSaved = savedQuery.data?.publicIds.includes(publicId) ?? false;

  const toggleSaved = () => {
    if (savedQuery.isPending) return;
    if (savedQuery.isError || !savedQuery.data?.authenticated) {
      toast.error("Could not check your saved collections. Please retry.");
      return;
    }

    setSaved.mutate({ publicId, isSaved: !isSaved });
  };

  const connectWithCreator = async () => {
    try {
      await sendFriendRequest.mutateAsync({ friendId: creatorId });
      toast.success(`Friend request sent to ${creatorName}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not connect with the creator",
      );
    }
  };

  const shareLocation = async () => {
    try {
      await shareGoogleMapsLocation(locationName, mapsUrl);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not share this location");
    }
  };

  return (
    <section aria-label="Location actions" className="space-y-3">
      <Button
        type="button"
        variant={isSaved ? "secondary" : "default"}
        className="min-h-11 w-full"
        disabled={
          savedQuery.isPending ||
          (setSaved.isPending && setSaved.variables?.publicId === publicId)
        }
        onClick={toggleSaved}
      >
        {savedQuery.isPending ? (
          <LoaderCircleIcon className="animate-spin" />
        ) : isSaved ? (
          <BookmarkCheckIcon />
        ) : (
          <BookmarkIcon />
        )}
        {isSaved ? "Saved to collections" : "Save location"}
      </Button>

      {showCreatorConnection && !isOwner && (
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-full"
          disabled={sendFriendRequest.isPending}
          onClick={() => void connectWithCreator()}
        >
          {sendFriendRequest.isPending ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : (
            <UserPlusIcon />
          )}
          Connect with creator
        </Button>
      )}

      {showCollectionLinks && (
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/collections"
            className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
          >
            My collections
          </Link>
          <Link
            href="/locations/new"
            className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
          >
            Add a place
          </Link>
        </div>
      )}

      <Button
        type="button"
        variant="ghost"
        className="min-h-10 w-full px-2 text-muted-foreground"
        onClick={() => void shareLocation()}
      >
        <Share2Icon />
        Share location
      </Button>
    </section>
  );
}
