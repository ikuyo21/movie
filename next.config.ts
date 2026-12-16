import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The badge sits on top of the player's play button.
  devIndicators: false,
  headers: () => [
    {
      // Other sites may show the player at /embed/..., and no other page.
      source: '/((?!embed/).*)',
      headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }],
    },
  ],
};

export default config;
