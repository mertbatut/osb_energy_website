import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { existsSync } from "node:fs";
import path from "node:path";
export default defineConfig({
  build: { manifest: true },
  plugins: [
    tailwindcss(),
    react(),
    {
      name: "prerendered-page-preview",
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          const url = new URL(req.url, "http://localhost");
          const html = path.join(
            server.config.root,
            server.config.build.outDir,
            url.pathname,
            "index.html",
          );
          if (url.pathname !== "/" && existsSync(html))
            req.url = url.pathname.replace(/\/$/, "") + "/index.html" + url.search;
          next();
        });
      },
    },
  ],
});
