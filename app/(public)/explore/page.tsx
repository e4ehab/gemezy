import { ExploreView } from "@/features/explore/views/explore-view";
import { requireAuth } from "@/lib/auth-utils";

type ExplorePageProps = {
  searchParams: Promise<{
    search?: string | string[];
    page?: string | string[];
  }>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  await requireAuth();
  const params = await searchParams;
  return <ExploreView search={params.search} page={params.page} />;
}