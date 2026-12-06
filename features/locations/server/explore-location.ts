import prisma from "@/lib/db";

const exploreLocationSelect = {
  publicId: true,
  locationName: true,
  name: true,
  description: true,
  tags: true,
  images: true,
  imagePositionX: true,
  imagePositionY: true,
  address: true,
  mapsUrl: true,
  visibility: true,
  userId: true,
  createdAt: true,
  user: {
    select: {
      name: true,
      image: true,
      publicId: true,
      username: true,
    },
  },
} as const;

export async function getExploreLocationBySlug(slug: string, viewerId: string) {
  if (!slug || slug.length > 180) return null;

  let location = await prisma.savedLocation.findFirst({
    where: { locationName: slug },
    select: exploreLocationSelect,
  });
  if (/^[a-f0-9]{32}$/i.test(slug)) {
    location ??= await prisma.savedLocation.findFirst({
      where: { shareId: slug },
      select: exploreLocationSelect,
    });
  }
  if (/^LOC@\d{8}$/i.test(slug)) {
    location ??= await prisma.savedLocation.findFirst({
      where: { publicId: slug.toUpperCase() },
      select: exploreLocationSelect,
    });
  }

  if (!location) return null;

  if (location.userId !== viewerId) {
    const [block, acceptedFriendship] = await Promise.all([
      prisma.friendBlock.findFirst({
        where: {
          OR: [
            { blockerId: location.userId, blockedId: viewerId },
            { blockerId: viewerId, blockedId: location.userId },
          ],
        },
        select: { id: true },
      }),
      location.visibility === "FRIENDS_ONLY"
        ? prisma.friendRequest.findFirst({
            where: {
              status: "ACCEPTED",
              OR: [
                { senderId: location.userId, recipientId: viewerId },
                { senderId: viewerId, recipientId: location.userId },
              ],
            },
            select: { id: true },
          })
        : Promise.resolve(null),
    ]);

    if (block) return null;
    if (location.visibility === "FRIENDS_ONLY" && !acceptedFriendship) {
      return null;
    }
    if (location.visibility === "PRIVATE") return null;
  }

  return location;
}

export type ExploreLocation = Omit<
  NonNullable<Awaited<ReturnType<typeof getExploreLocationBySlug>>>,
  "userId"
>;
