/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@expenseapp/ui'],
  eslint: {
    // allow build to proceed even if lint errors exist
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
