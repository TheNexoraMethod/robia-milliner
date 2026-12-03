/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow images served from Supabase Storage (public buckets),
    // e.g. https://<project>.supabase.co/storage/v1/object/public/site-images/hero.jpg
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

module.exports = nextConfig;
