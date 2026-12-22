/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    "/card": ["./public/art/color/**/*", "./public/art/mono/**/*", "./public/art/stems/**/*", "./assets/fonts/newsreader.ttf"],
  },
  async headers() {
    return [
      {
        source: "/art/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
