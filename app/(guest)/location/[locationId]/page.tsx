import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PublicLocationView } from "@/features/locations/components/public-location-view";
import { getPublicLocationBySlug } from "@/features/locations/server/public-location";
import { getPublicLocationSharePath } from "@/features/locations/utils";
import { auth } from "@/lib/auth";

type PublicLocationPageProps = {
  params: Promise<{ locationId: string }>;
};

const fallbackMetadata: Metadata = {
  title: "Shared location | GemEzy",
  robots: { index: false, follow: false },
};

export async function generateMetadata({
  params,
}: PublicLocationPageProps): Promise<Metadata> {
  const { locationId } = await params;
  const location = await getPublicLocationBySlug(locationId);
  if (!location) return fallbackMetadata;

  const description =
    location.description?.trim() || `Explore ${location.name} on GemEzy.`;

  return {
    title: `${location.name} | GemEzy`,
    description,
    alternates: {
      canonical: getPublicLocationSharePath(location.locationName),
    },
    openGraph: {
      type: "article",
      title: `${location.name} | GemEzy`,
      description,
      url: getPublicLocationSharePath(location.locationName),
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
    robots: { index: true, follow: true },
  };
}

export default async function PublicLocationPage({
  params,
}: PublicLocationPageProps) {
  const { locationId } = await params;
  const [location, session] = await Promise.all([
    getPublicLocationBySlug(locationId),
    auth.api.getSession({ headers: await headers() }),
  ]);
  if (!location) notFound();

  const { userId, ...publicLocation } = location;
  const isAuthenticated = Boolean(session);
  const isOwner = session?.user.id === userId;

  return (
    <PublicLocationView
      location={publicLocation}
      isAuthenticated={isAuthenticated}
      isOwner={isOwner}
    />
  );
}
