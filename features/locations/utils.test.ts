import assert from "node:assert/strict";
import test from "node:test";
import {
  getLocationPromotionState,
} from "./constants/promotion-plans";
import { getGoogleMapsShareData } from "./share";
import {
  cleanPromotionCheckoutReturnUrl,
  getExploreLocationPath,
  getLocationMapEmbedUrl,
  getLegacyLocationRouteSlugs,
  getLocationSharePath,
  getLocationPublicShareSlugs,
  getLocationRouteSlugs,
  normalizeLocationName,
  parseLocationTags,
} from "./utils";

test("removes Polar checkout tokens and status from the success URL", () => {
  const url = new URL(
    "https://gemezy.example/locations/cafe?promotion=success&plan=single-elite&customer_session_token=private&checkout_id=order-123&tab=photos",
  );

  cleanPromotionCheckoutReturnUrl(url);

  assert.equal(url.pathname, "/locations/cafe");
  assert.equal(url.search, "?tab=photos");
});

test("normalizes LocationName values for URL use", () => {
  assert.equal(normalizeLocationName("Cafe by the River"), "cafe-by-the-river");
  assert.equal(normalizeLocationName("  "), "");
});

test("parses hashtag-separated tags and keeps comma-separated entries compatible", () => {
  assert.deepEqual(
    parseLocationTags("#Restaurant #Brunch #date-night"),
    ["restaurant", "brunch", "date-night"],
  );
  assert.deepEqual(parseLocationTags("restaurant, brunch"), ["restaurant", "brunch"]);
});

test("uses the Explore detail route for public locations and preserves legacy share links", () => {
  assert.equal(getExploreLocationPath("cafe by the river"), "/explore/cafe%20by%20the%20river");
  assert.equal(
    getLocationSharePath("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"),
    "/share/locations/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  );
});

test("shares the Google Maps destination instead of a GemEzy location page", () => {
  const shareData = getGoogleMapsShareData("Riverside Cafe", "Riverside Cafe, Cairo");

  assert.equal(shareData.title, "Riverside Cafe");
  assert.equal(
    shareData.url,
    "https://www.google.com/maps/search/?api=1&query=Riverside%20Cafe%2C%20Cairo",
  );
  assert.equal(shareData.text, "Riverside Cafe on Google Maps");
});

test("builds an interactive public map without accepting invalid coordinates", () => {
  const mapUrl = getLocationMapEmbedUrl(
    "https://www.google.com/maps/search/?api=1&query=30.06488%2C31.30063",
    "Cafe",
  );
  assert.match(mapUrl, /^https:\/\/www\.openstreetmap\.org\/export\/embed\.html\?/);
  assert.match(mapUrl, /marker=30\.06488%2C31\.30063/);

  const fallbackUrl = getLocationMapEmbedUrl(
    "https://www.google.com/maps/search/?api=1&query=91%2C181",
    "Cafe by the river",
  );
  assert.match(fallbackUrl, /^https:\/\/www\.google\.com\/maps\?/);
  assert.match(fallbackUrl, /q=Cafe\+by\+the\+river/);
});

test("uses unique LocationName values for personal and public routes", () => {
  const locations = [
    {
      name: "Cafe",
      locationName: "cafe-downtown",
      publicId: "LOC@00000001",
      shareId: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    },
    {
      name: "Cafe",
      locationName: "cafe-by-the-river",
      publicId: "LOC@00000002",
      shareId: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    },
  ];

  const routeSlugs = getLocationRouteSlugs(locations);
  const shareSlugs = getLocationPublicShareSlugs(locations);

  assert.equal(routeSlugs.get(locations[0].publicId), "cafe-downtown");
  assert.equal(routeSlugs.get(locations[1].publicId), "cafe-by-the-river");
  assert.equal(shareSlugs.get(locations[0].shareId), "cafe-downtown");
  assert.equal(shareSlugs.get(locations[1].shareId), "cafe-by-the-river");
});

test("keeps previously generated location routes resolvable", () => {
  const locations = [
    { name: "Cafe", publicId: "LOC@00000001" },
    { name: "Cafe", publicId: "LOC@00000002" },
  ];
  const legacySlugs = getLegacyLocationRouteSlugs(locations);

  assert.equal(legacySlugs.get(locations[0].publicId), "cafe-00000001");
  assert.equal(legacySlugs.get(locations[1].publicId), "cafe-00000002");
});

test("reports only unexpired paid plans as active", () => {
  const now = new Date("2026-11-07T20:00:00.000Z");
  assert.equal(
    getLocationPromotionState(
      {
        status: "ACTIVE",
        pendingUntil: now,
        expiresAt: new Date("2026-11-08T20:00:00.000Z"),
      },
      now,
    ),
    "ACTIVE",
  );
  assert.equal(
    getLocationPromotionState(
      {
        status: "ACTIVE",
        pendingUntil: now,
        expiresAt: new Date("2026-11-06T20:00:00.000Z"),
      },
      now,
    ),
    "FREE",
  );
});

test("reports unexpired and expired checkouts correctly", () => {
  const now = new Date("2026-11-07T20:00:00.000Z");
  assert.equal(
    getLocationPromotionState(
      {
        status: "PENDING",
        pendingUntil: new Date("2026-11-07T20:30:00.000Z"),
        expiresAt: null,
      },
      now,
    ),
    "PENDING",
  );
  assert.equal(
    getLocationPromotionState(
      {
        status: "PENDING",
        pendingUntil: new Date("2026-11-07T19:30:00.000Z"),
        expiresAt: null,
      },
      now,
    ),
    "FREE",
  );
});
