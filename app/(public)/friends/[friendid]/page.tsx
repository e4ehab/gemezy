import { notFound, redirect } from "next/navigation";
import {
  FriendIdView,
} from "@/features/friends/views/friend-id-view";
import { prefetchFriend } from "@/features/friends/server/prefetch";
import { requireAuth } from "@/lib/auth-utils";
import { HydrateClient } from "@/trpc/server";
import { normalizeFriendProfileRouteParam } from "@/features/friends/utils";
import { FRIEND_PUBLIC_ID_PATTERN } from "@/features/friends/constants";
import prisma from "@/lib/db";

export default async function FriendDetailsPage({
  params,
}: {
  params: Promise<{ friendid: string }>;
}) {
  await requireAuth();
  const { friendid: rawIdentifier } = await params;
  const identifier = normalizeFriendProfileRouteParam(rawIdentifier);
  if (!identifier) notFound();

  if (FRIEND_PUBLIC_ID_PATTERN.test(identifier)) {
    const user = await prisma.user.findUnique({
      where: { publicId: identifier.toUpperCase() },
      select: { username: true },
    });
    if (!user) notFound();
    redirect(`/friends/${encodeURIComponent(user.username)}`);
  }

  const initialData = await prefetchFriend(identifier);

  return (
    <HydrateClient>
      <FriendIdView username={identifier} initialData={initialData} />
    </HydrateClient>
  );
}