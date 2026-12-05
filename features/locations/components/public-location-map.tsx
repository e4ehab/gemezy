import { ArrowUpRightIcon, MapPinIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  getGoogleMapsUrl,
  getLocationMapEmbedUrl,
} from "@/features/locations/utils";

export function PublicLocationMap({
  name,
  address,
  mapsUrl,
}: {
  name: string;
  address: string | null;
  mapsUrl: string;
}) {
  const embedUrl = getLocationMapEmbedUrl(mapsUrl, address || name);

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">Find this place</h2>
        {address && (
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{address}</p>
        )}
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-muted">
        <iframe
          title={`Map showing ${name}`}
          src={embedUrl}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-56 w-full border-0 sm:h-64"
        />
      </div>
      <a
        href={getGoogleMapsUrl(mapsUrl)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${buttonVariants({ variant: "outline" })} min-h-11 w-full`}
      >
        <MapPinIcon />
        Open in Maps
        <ArrowUpRightIcon className="ml-auto" />
      </a>
    </section>
  );
}
