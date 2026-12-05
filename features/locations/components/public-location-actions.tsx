"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BookmarkIcon,
  BookmarkCheckIcon,
  CheckIcon,
  CopyIcon,
  LoaderCircleIcon,
  Share2Icon,
  UserPlusIcon,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSendFriendRequest } from "@/features/friends/hooks/use-friends";
import { useSetCollectionSaved } from "@/features/collections/hooks/use-collections";
import { useTRPC } from "@/trpc/client";
import { cn } from "@/lib/utils";

type PromptAction = "save" | "connect" | "collections" | "add-location";

const promptCopy: Record<PromptAction, { title: string; description: string }> = {
  save: {
    title: "Save this place",
    description: "Sign in or create a free account to keep this location in your collections.",
  },
  connect: {
    title: "Connect with the creator",
    description: "Join GemEzy to connect with the person who shared this location.",
  },
  collections: {
    title: "Your collections",
    description: "Sign in to see the locations you have saved.",
  },
  "add-location": {
    title: "Add your own place",
    description: "Create a free account to save and share places of your own.",
  },
};

export function PublicLocationActions({
  isAuthenticated,
  isOwner,
  publicId,
  creatorId,
  creatorName,
  locationName,
  locationUrl,
}: {
  isAuthenticated: boolean;
  isOwner: boolean;
  publicId: string;
  creatorId: string;
  creatorName: string;
  locationName: string;
  locationUrl: string;
}) {
  const trpc = useTRPC();
  const savedQuery = useQuery({
    ...trpc.collections.getSavedIds.queryOptions(),
    enabled: isAuthenticated,
  });
  const setSaved = useSetCollectionSaved();
  const sendFriendRequest = useSendFriendRequest();
  const [promptAction, setPromptAction] = useState<PromptAction | null>(null);

  const isSaved = savedQuery.data?.publicIds.includes(publicId) ?? false;
  const callbackUrl = encodeURIComponent(locationUrl);
  const loginUrl = `/login?callbackURL=${callbackUrl}`;
  const signupUrl = `/signup?callbackURL=${callbackUrl}`;

  const toggleSaved = () => {
    if (!isAuthenticated) {
      setPromptAction("save");
      return;
    }

    if (savedQuery.isPending) return;
    if (savedQuery.isError || !savedQuery.data?.authenticated) {
      toast.error("Could not check your saved collections. Please retry.");
      return;
    }

    setSaved.mutate({ publicId, isSaved: !isSaved });
  };

  const connectWithCreator = async () => {
    if (!isAuthenticated) {
      setPromptAction("connect");
      return;
    }

    try {
      await sendFriendRequest.mutateAsync({ friendId: creatorId });
      toast.success(`Friend request sent to ${creatorName}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not connect with the creator",
      );
    }
  };

  const copyLocationUrl = async () => {
    try {
      await navigator.clipboard.writeText(new URL(locationUrl, window.location.origin).toString());
      toast.success("Location link copied");
    } catch {
      toast.error("Could not copy the location link");
    }
  };

  const shareLocation = async () => {
    const url = new URL(locationUrl, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title: locationName, url });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        toast.error("Could not share this location");
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Share link copied");
    } catch {
      toast.error("Could not copy the location link");
    }
  };

  const actionCopy = promptAction ? promptCopy[promptAction] : null;

  return (
    <>
      <section aria-label="Location actions" className="space-y-3">
        <Button
          type="button"
          variant={isSaved ? "secondary" : "default"}
          className="min-h-11 w-full"
          disabled={
            (isAuthenticated && savedQuery.isPending) ||
            (setSaved.isPending && setSaved.variables?.publicId === publicId)
          }
          onClick={toggleSaved}
        >
          {isAuthenticated && savedQuery.isPending ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : isSaved ? (
            <BookmarkCheckIcon />
          ) : (
            <BookmarkIcon />
          )}
          {isSaved ? "Saved to collections" : "Save location"}
        </Button>

        {!isOwner && (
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

        {isAuthenticated ? (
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
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 px-2"
              onClick={() => setPromptAction("collections")}
            >
              My collections
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 px-2"
              onClick={() => setPromptAction("add-location")}
            >
              Add a place
            </Button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="ghost"
            className="min-h-10 px-2 text-muted-foreground"
            onClick={() => void copyLocationUrl()}
          >
            <CopyIcon />
            Copy link
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="min-h-10 px-2 text-muted-foreground"
            onClick={() => void shareLocation()}
          >
            <Share2Icon />
            Share
          </Button>
        </div>
      </section>

      <Dialog
        open={promptAction !== null}
        onOpenChange={(open) => {
          if (!open) setPromptAction(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{actionCopy?.title}</DialogTitle>
            <DialogDescription>{actionCopy?.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Link
              href={loginUrl}
              className={cn(buttonVariants({ variant: "outline" }), "min-h-10")}
              onClick={() => setPromptAction(null)}
            >
              Sign in
            </Link>
            <Link
              href={signupUrl}
              className={cn(buttonVariants(), "min-h-10")}
              onClick={() => setPromptAction(null)}
            >
              <CheckIcon />
              Create a free account
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
