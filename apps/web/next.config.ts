import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@traindex/core', '@traindex/viewer'],
};

export default nextConfig;
