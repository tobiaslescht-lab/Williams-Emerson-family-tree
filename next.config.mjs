/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  outputFileTracingIncludes: {
    "/*": ["./content/**/*", "./migrations/**/*", "./drive_article_links.json"],
  },
};

export default nextConfig;
