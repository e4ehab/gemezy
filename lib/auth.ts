// lib/auth.ts

import { APIError, betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { checkout, polar, portal, webhooks } from "@polar-sh/better-auth";
import prisma from "@/lib/db";
import { polarClient } from "@/lib/polar";
import {
  onPromotionCheckoutCreated,
  onPromotionCheckoutUpdated,
  onPromotionOrderPaid,
  onPromotionOrderUpdated,
} from "@/features/locations/server/promotion-webhooks";
import {
  normalizeUsername,
  USERNAME_FORMAT_ERROR,
  USERNAME_LENGTH_ERROR,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from "@/features/auth/username";

const getPolarProducts = async () => {
  const singleRefreshProductId = process.env.POLAR_SINGLE_REFRESH_PRODUCT_ID;
  const singleFeaturedProductId = process.env.POLAR_SINGLE_FEATURED_PRODUCT_ID;
  const singleEliteProductId = process.env.POLAR_SINGLE_ELITE_PRODUCT_ID;

  if (
    !singleRefreshProductId ||
    !singleFeaturedProductId ||
    !singleEliteProductId
  ) {
    throw new Error(
      "Set all three single-promotion Polar product IDs before enabling checkout.",
    );
  }

  return [
    { productId: singleRefreshProductId, slug: "single-refresh" },
    { productId: singleFeaturedProductId, slug: "single-featured" },
    { productId: singleEliteProductId, slug: "single-elite" },
  ];
};

const polarWebhookSecret = process.env.POLAR_WEBHOOK_SECRET;
const promotionWebhooks = polarWebhookSecret
  ? webhooks({
      secret: polarWebhookSecret,
      onCheckoutCreated: onPromotionCheckoutCreated,
      onCheckoutUpdated: onPromotionCheckoutUpdated,
      onOrderPaid: onPromotionOrderPaid,
      onOrderUpdated: onPromotionOrderUpdated,
    })
  : null;

function validateUsername(value: string) {
  if (
    value.length < USERNAME_MIN_LENGTH ||
    value.length > USERNAME_MAX_LENGTH
  ) {
    throw new APIError("BAD_REQUEST", { message: USERNAME_LENGTH_ERROR });
  }
  if (!USERNAME_PATTERN.test(value)) {
    throw new APIError("BAD_REQUEST", { message: USERNAME_FORMAT_ERROR });
  }
  return normalizeUsername(value);
}

async function generateSocialUsername(name: string, userId: string) {
  const rawBase = normalizeUsername(name).replace(/[^a-z0-9._]/g, "");
  const base = (rawBase.length >= USERNAME_MIN_LENGTH ? rawBase : "user").slice(
    0,
    70,
  );
  const idSuffix = userId.toLowerCase().replace(/[^a-z0-9]/g, "");

  if (!idSuffix) {
    throw new APIError("INTERNAL_SERVER_ERROR", {
      message: "Could not generate a username for this account.",
    });
  }

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const suffix = attempt === 0 ? idSuffix : `${idSuffix}_${attempt}`;
    const username = `${base.slice(0, 99 - suffix.length)}_${suffix}`;
    const existingUser = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });
    if (!existingUser) return username;
  }

  throw new APIError("INTERNAL_SERVER_ERROR", {
    message: "Could not generate a unique username for this account.",
  });
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
        input: true,
        unique: true,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: getPolarProducts,
          successUrl: process.env.POLAR_SUCCESS_URL,
          returnUrl: process.env.POLAR_SUCCESS_URL,
          authenticatedUsersOnly: true,
        }),
        portal(),
        ...(promotionWebhooks ? [promotionWebhooks] : []),
      ],
    }),
  ],
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const isEmailSignUp = context?.path === "/sign-up/email";
          const requestedUsername = user.username;
          if (typeof requestedUsername !== "string" && isEmailSignUp) {
            throw new APIError("BAD_REQUEST", {
              message: "Username is required.",
            });
          }

          const username =
            typeof requestedUsername === "string"
              ? validateUsername(requestedUsername)
              : await generateSocialUsername(user.name, user.id);
          const existingUser = await prisma.user.findUnique({
            where: { username },
            select: { id: true },
          });
          if (existingUser) {
            throw new APIError("CONFLICT", { message: "Username is taken" });
          }

          return {
            data: {
              ...user,
              name: isEmailSignUp ? username : user.name,
              username,
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true, //so after registering sign in auutomatically , instead of sign in after registering
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
});