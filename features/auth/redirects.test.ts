import assert from "node:assert/strict";
import test from "node:test";
import { getSafeAuthCallbackUrl } from "@/features/auth/redirects";

test("keeps safe same-origin auth callback paths", () => {
  assert.equal(
    getSafeAuthCallbackUrl("/location/cafe?intent=save#details", "https://gemezy.com"),
    "/location/cafe?intent=save#details",
  );
});

test("rejects external and auth-loop callback URLs", () => {
  assert.equal(
    getSafeAuthCallbackUrl("https://example.com/steal", "https://gemezy.com"),
    "/locations",
  );
  assert.equal(
    getSafeAuthCallbackUrl("//example.com/steal", "https://gemezy.com"),
    "/locations",
  );
  assert.equal(
    getSafeAuthCallbackUrl("/login?callbackURL=/login", "https://gemezy.com"),
    "/locations",
  );
});
