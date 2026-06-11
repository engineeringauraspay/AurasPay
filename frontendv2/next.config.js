import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const API_URL = process.env.API_PROXY_TARGET || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const nextConfig = {
  assetPrefix: process.env.NODE_ENV === 'production' ? '/_dashapp' : '',
  outputFileTracingRoot: process.cwd(),
  // Prevent WalletConnect / pino / thread-stream from being bundled server-side
  // (they reference Node.js internals and test files Turbopack can't parse)
  serverExternalPackages: [
    'pino',
    'thread-stream',
    '@walletconnect/ethereum-provider',
    '@walletconnect/universal-provider',
  ],
  async redirects() {
    return [
      { source: '/create-payment',    destination: '/dashboard/create-payment', permanent: false },
      { source: '/payments',          destination: '/dashboard/payments',        permanent: false },
      { source: '/payments/:id',      destination: '/dashboard/payments/:id',    permanent: false },
      { source: '/plans',             destination: '/dashboard/plans',           permanent: false },
      { source: '/settings',          destination: '/dashboard/settings',        permanent: false },
      { source: '/pos',               destination: '/dashboard/pos',             permanent: false },
      { source: '/plugins',           destination: '/dashboard/plugins',         permanent: false },
      { source: '/api-docs',          destination: '/dashboard/api-docs',        permanent: false },
      { source: '/help',              destination: '/dashboard/help',            permanent: false },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${API_URL}/api/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  webpack(config) {
    const fileLoaderRule = config.module.rules.find((rule) =>
      rule.test?.test?.('.svg'),
    )

    config.module.rules.push(
      // Reapply the existing rule, but only for svg imports ending in ?url
      {
        ...fileLoaderRule,
        test: /\.svg$/i,
        resourceQuery: /url/, // *.svg?url
      },
      // Convert all other *.svg imports to React components
      {
        test: /\.svg$/i,
        issuer: fileLoaderRule.issuer,
        resourceQuery: { not: [...fileLoaderRule.resourceQuery.not, /url/] }, // exclude if *.svg?url
        use: ['@svgr/webpack'],
      },
    )

    // Modify the file loader rule to ignore *.svg, since we have it handled now.
    fileLoaderRule.exclude = /\.svg$/i

    return config
  },
  images: {
    // Only override the image path in production (where assetPrefix is /_dashapp)
    ...(process.env.NODE_ENV === 'production' && { path: '/_dashapp/_next/image' }),
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3845',
        pathname: '/assets/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'coin-images.coingecko.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'assets.coingecko.com',
        pathname: '/**',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
