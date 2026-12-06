import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/auth-utils";
import { getExploreLocationBySlug } from "@/features/locations/server/explore-location";
import {
  getExploreLocationPath,
  getLegacyLocationPublicShareSlugs,
} from "@/features/locations/utils";

type SharedLocationPageProps = {
  params: Promise<{ locationSlug: string }>;
};

const isValidShareId = (value: string) => /^[a-f0-9]{32}$/i.test(value);

async function findSharedLocationName(locationSlug: string) {
  if (isValidShareId(locationSlug)) {
    const location = await prisma.savedLocation.findFirst({
      where: {
        shareId: locationSlug,
        visibility: { in: ["PUBLIC", "FRIENDS_ONLY"] },
      },
      select: { locationName: true },
    });

    if (!location) return null;
    return location.locationName;
  }

  const publicLocations = await prisma.savedLocation.findMany({
    where: { visibility: "PUBLIC" },
    select: { shareId: true, name: true, locationName: true },
  });
  const legacyShareSlugs = getLegacyLocationPublicShareSlugs(publicLocations);
  const publicMatch = publicLocations.find(
    ({ shareId, locationName }) =>
      locationName === locationSlug ||
      legacyShareSlugs.get(shareId) === locationSlug,
  );
  if (publicMatch) return publicMatch.locationName;

  const friendsOnlyLocation = await prisma.savedLocation.findFirst({
    where: { locationName: locationSlug, visibility: "FRIENDS_ONLY" },
    select: { locationName: true },
  });
  return friendsOnlyLocation?.locationName ?? null;
}

export const metadata: Metadata = {
  title: "Shared location | GemEzy",
  robots: { index: false, follow: false },
};

export default async function SharedLocationPage({
  params,
}: SharedLocationPageProps) {
  const { locationSlug } = await params;
  const session = await requireAuth(
    `/share/locations/${encodeURIComponent(locationSlug)}`,
  );

  const locationName = await findSharedLocationName(locationSlug);
  if (!locationName) notFound();
  const location = await getExploreLocationBySlug(locationName, session.user.id);
  if (!location) notFound();

  redirect(getExploreLocationPath(location.locationName));
}
