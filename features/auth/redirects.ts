const DEFAULT_AUTH_CALLBACK_URL = "/locations";

export function getSafeAuthCallbackUrl(
  callbackURL: string | null | undefined,
  origin: string,
) {
  if (!callbackURL) return DEFAULT_AUTH_CALLBACK_URL;

  try {
    const baseUrl = new URL(origin);
    const callback = new URL(callbackURL, baseUrl);
    if (
      callback.origin !== baseUrl.origin ||
      callback.pathname === "/login" ||
      callback.pathname === "/signup"
    ) {
      return DEFAULT_AUTH_CALLBACK_URL;
    }

    return `${callback.pathname}${callback.search}${callback.hash}`;
  } catch {
    return DEFAULT_AUTH_CALLBACK_URL;
  }
}
