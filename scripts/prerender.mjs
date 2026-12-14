import fs from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: "custom",
});
try {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const { allRoutes, resolveRoute, metadata, origin } =
    await server.ssrLoadModule("/src/site/routes.js");
  const template = await fs.readFile("dist/index.html", "utf8");
  const manifest = JSON.parse(await fs.readFile("dist/.vite/manifest.json", "utf8"));
  const assetMap = Object.entries(manifest)
    .filter(([key]) => key.startsWith("src/assets/"))
    .map(([key, entry]) => ["/" + key, "/" + entry.file]);
  const escape = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  for (const routePath of [...allRoutes, "/404"]) {
    const route = resolveRoute(routePath),
      meta = metadata(route);
    const values = [
      ["name", "description", meta.description],
      ["name", "robots", meta.noindex ? "noindex, follow" : "index, follow"],
      ["property", "og:title", meta.title],
      ["property", "og:description", meta.description],
      ["property", "og:url", meta.canonical],
      ["property", "og:image", meta.image],
      ["property", "og:type", route.page === "yazi" ? "article" : "website"],
      ["property", "og:locale", "tr_TR"],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", meta.title],
      ["name", "twitter:description", meta.description],
      ["name", "twitter:image", meta.image],
    ];
    const head =
      values
        .map(([attr, key, value]) => `<meta ${attr}="${key}" content="${escape(value)}"/>`)
        .join("") + `<link rel="canonical" href="${escape(meta.canonical)}"/>`;
    const html = template
      .replace(/<title>.*?<\/title>/, `<title>${escape(meta.title)}</title>`)
      .replace("<!--site-meta-->", head)
      .replace("<!--site-app-->", renderToString(React.createElement(App, { url: routePath })))
      .replace("<body>", "<body" + (route.page === "ana" ? ' class="editorial-home"' : "") + ">");
    const target =
      routePath === "/"
        ? "dist/index.html"
        : routePath === "/404"
          ? "dist/404.html"
          : path.join("dist", routePath, "index.html");
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(
      target,
      assetMap.reduce((text, [source, target]) => text.replaceAll(source, target), html),
    );
  }
  await fs.writeFile(
    "dist/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${allRoutes
      .filter((p) => p !== "/tasarim-sistemi" && !p.startsWith("/bess-onizleme/"))
      .map((p) => `<url><loc>${origin}${p}</loc></url>`)
      .join("")}</urlset>`,
  );
  await fs.writeFile(
    "dist/robots.txt",
    `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
  );
  console.log(
    `Prerendered ${allRoutes.length} pages and 404; sitemap and robots generated for ${origin}`,
  );
} finally {
  await server.close();
}
