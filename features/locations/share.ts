import { getGoogleMapsUrl } from "@/features/locations/utils";

export function getGoogleMapsShareData(name: string, mapsUrl: string): ShareData {
  const url = getGoogleMapsUrl(mapsUrl);
  return {
    title: name,
    text: `${name} on Google Maps`,
    url,
  };
}

export async function shareGoogleMapsLocation(name: string, mapsUrl: string) {
  const shareData = getGoogleMapsShareData(name, mapsUrl);

  if (navigator.share) {
    await navigator.share(shareData);
    return;
  }

  const message = `${name}\n${shareData.url}`;
  const popup = window.open(
    `https://wa.me/?text=${encodeURIComponent(message)}`,
    "_blank",
  );
  if (!popup) {
    throw new Error("Could not open a sharing window.");
  }
  popup.opener = null;
}
