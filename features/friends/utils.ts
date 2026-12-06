import { FRIEND_PUBLIC_ID_PATTERN } from "@/features/friends/constants";
import { USERNAME_PATTERN } from "@/features/auth/username";

export function normalizeFriendProfileRouteParam(value: string) {
  let decodedValue: string;
  try {
    decodedValue = decodeURIComponent(value);
  } catch {
    return null;
  }

  const identifier = decodedValue.toLowerCase();
  return USERNAME_PATTERN.test(identifier) ||
    FRIEND_PUBLIC_ID_PATTERN.test(identifier)
    ? identifier
    : null;
}