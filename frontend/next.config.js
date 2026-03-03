/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'assets.catawiki.nl', pathname: '/**' },
      { protocol: 'https', hostname: 'cdn.catawiki.net', pathname: '/**' },
    ],
  },
  experimental: {
    turbopackClientSideNestedAsyncChunking: true,
  },
};

module.exports = nextConfig;
