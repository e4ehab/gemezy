import prisma from "@/lib/db";

const publicLocationSelect = {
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
  userId: true,
  user: {
    select: {
      name: true,
      image: true,
      publicId: true,
    },
  },
} as const;

export async function getPublicLocationBySlug(slug: string) {
  if (!slug || slug.length > 180) return null;

  const where = { visibility: "PUBLIC" as const };
  const locationNameMatch = await prisma.savedLocation.findFirst({
    where: { ...where, locationName: slug },
    select: publicLocationSelect,
  });
  if (locationNameMatch) return locationNameMatch;

  if (/^[a-f0-9]{32}$/i.test(slug)) {
    return prisma.savedLocation.findFirst({
      where: { ...where, shareId: slug },
      select: publicLocationSelect,
    });
  }

  if (/^LOC@\d{8}$/i.test(slug)) {
    return prisma.savedLocation.findFirst({
      where: { ...where, publicId: slug.toUpperCase() },
      select: publicLocationSelect,
    });
  }

  return null;
}

export type PublicLocation = Omit<
  NonNullable<Awaited<ReturnType<typeof getPublicLocationBySlug>>>,
  "userId"
>;
