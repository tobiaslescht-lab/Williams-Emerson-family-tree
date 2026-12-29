/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  outputFileTracingIncludes: {
    "/*": ["./content/**/*", "./migrations/**/*", "./drive_article_links.json", "./data/map-events.json", "./data/map-places.json", "./data/map-unresolved.json", "./data/article-boxes.json"],
  },
};

export default nextConfig;
