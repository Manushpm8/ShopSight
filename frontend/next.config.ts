import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'kumo-public-datasets.s3.us-west-2.amazonaws.com',
        port: '',
        pathname: '/demo_hnm/images/**',
      },
    ],
  },
};

export default nextConfig;
