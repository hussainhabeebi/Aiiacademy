// Cloudflare Worker entry: /api/* goes to the API; candidate profiles and the sitemap are built from the database
// (so search engines can read them); everything else is a static file from public/.
import { onRequest, candidatePage, sitemap } from "../functions/api/[[path]].js";

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return onRequest({ request, env, waitUntil: ctx.waitUntil.bind(ctx) });
    }
    if (request.method === "GET" || request.method === "HEAD") {
      if (pathname === "/sitemap.xml") return sitemap(request, env);
      if (/^\/candidates\/[a-z0-9-]+\/?$/.test(pathname) && !/\.(js|html|css)$/.test(pathname)) return candidatePage(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
