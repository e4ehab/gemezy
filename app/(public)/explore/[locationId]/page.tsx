import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExploreLocationView } from "@/features/explore/components/explore-location-view";
import { getExploreLocationPath } from "@/features/locations/utils";
import { getExploreLocationBySlug } from "@/features/locations/server/explore-location";
import { requireAuth } from "@/lib/auth-utils";

type ExploreLocationPageProps = {
  params: Promise<{ locationId: string }>;
};

const fallbackMetadata: Metadata = {
  title: "Explore location | GemEzy",
  robots: { index: false, follow: false },
};

export async function generateMetadata({
  params,
}: ExploreLocationPageProps): Promise<Metadata> {
  const { locationId } = await params;
  const session = await requireAuth(getExploreLocationPath(locationId));
  const location = await getExploreLocationBySlug(locationId, session.user.id);
  if (!location) return fallbackMetadata;

  const description =
    location.description?.trim() || `Explore ${location.name} on GemEzy.`;
  const url = getExploreLocationPath(location.locationName);

  return {
    title: `${location.name} | GemEzy`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: `${location.name} | GemEzy`,
      description,
      url,
      siteName: "GemEzy",
      images: location.images[0]
        ? [{ url: location.images[0], alt: location.name }]
        : undefined,
    },
    twitter: {
      card: location.images[0] ? "summary_large_image" : "summary",
      title: `${location.name} | GemEzy`,
      description,
      images: location.images[0] ? [location.images[0]] : undefined,
    },
    robots: { index: false, follow: false },
  };
}

export default async function ExploreLocationPage({
  params,
}: ExploreLocationPageProps) {
  const { locationId } = await params;
  const session = await requireAuth(getExploreLocationPath(locationId));
  const location = await getExploreLocationBySlug(locationId, session.user.id);
  if (!location) notFound();

  const { userId, ...publicLocation } = location;

  return (
    <ExploreLocationView
      location={publicLocation}
      isOwner={session.user.id === userId}
    />
  );
}
