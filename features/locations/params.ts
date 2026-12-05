import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs/server";
import { LOCATION_VISIBILITY_FILTERS } from "@/features/locations/constants";

export const LOCATIONS_PAGE_SIZE = 10;

export const locationsParams = {
  page: parseAsInteger.withDefault(1).withOptions({ clearOnDefault: true }),
  search: parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  visibility: parseAsStringLiteral(LOCATION_VISIBILITY_FILTERS)
    .withDefault("ALL")
    .withOptions({ clearOnDefault: true }),
};
