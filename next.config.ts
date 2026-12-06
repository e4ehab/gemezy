import type { NextConfig } from "next";

const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        ...(cloudinaryCloudName
          ? { pathname: `/${cloudinaryCloudName}/image/upload/**` }
          : {}),
      },
    ],
  },
};

export default nextConfig;
