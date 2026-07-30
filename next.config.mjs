/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingExcludes: {
    '*': [
      'node_modules/@swc/core-linux-x64-gnu',
      'node_modules/@swc/core-linux-x64-musl',
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'waorqnmeuywgauyaascb.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  // ── Security Headers ────────────────────────────────────────────
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Mencegah MIME type sniffing
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Mencegah clickjacking
          { key: 'X-Frame-Options', value: 'DENY' },
          // Referrer policy ketat
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Batasi fitur browser berbahaya
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // Cross-Origin Opener Policy
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          // HSTS (sudah ada di Vercel, diperkuat di sini)
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
      // Endpoint order & tracking: paksa no-store di semua lapisan
      {
        source: '/api/orders/:path*',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
          { key: 'Surrogate-Control', value: 'no-store' },
        ],
      },
      {
        source: '/api/upload-bukti',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        ],
      },
    ]
  },
}

export default nextConfig
