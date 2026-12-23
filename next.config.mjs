/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async redirects() {
    return [
      {
        source: '/tools/remove-pdf-pages',
        destination: '/tools/remove-pages',
        permanent: true,
      },
      // Old signing guide page, merged into the tool
      { source: '/sign-pdf', destination: '/tools/sign-pdf', permanent: true },
      // Merged tool categories (navigation redesign, spec 7.2)
      { source: '/audio-tools', destination: '/video-tools', permanent: true },
      { source: '/design-tools', destination: '/image-tools', permanent: true },
      { source: '/data-tools', destination: '/developer-tools', permanent: true },
      { source: '/document-tools', destination: '/text-tools', permanent: true },
      { source: '/email-tools', destination: '/all-tools', permanent: true },
    ];
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    return config;
  },
};

export default nextConfig;
