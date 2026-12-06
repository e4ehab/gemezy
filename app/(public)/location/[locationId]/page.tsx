import { redirect } from "next/navigation";
import { getExploreLocationPath } from "@/features/locations/utils";
import { requireAuth } from "@/lib/auth-utils";

type LegacyLocationPageProps = {
  params: Promise<{ locationId: string }>;
};

export default async function LegacyLocationPage({
  params,
}: LegacyLocationPageProps) {
  const { locationId } = await params;
  await requireAuth(getExploreLocationPath(locationId));
  redirect(getExploreLocationPath(locationId));
}
