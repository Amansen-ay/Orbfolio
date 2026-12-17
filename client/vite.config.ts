import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

/** Where the API runs in development (same default as src/shared/api/axiosInstance.ts). */
const API_URL = process.env.VITE_API_URL ?? "http://localhost:3000";
const PROFILE_PATH = /^\/([a-z0-9._-]{1,40})\/?$/i;

/**
 * Share previews in development: the HTML for /:username gets the page's Open Graph tags from the API, the
 * same way the production server adds them (server: interfaces/http/share/clientPages.ts).
 */
function shareTags(): Plugin {
  return {
    name: "orbfolio-share-tags",
    transformIndexHtml: {
      order: "pre",
      async handler(html, ctx) {
        const username = ctx.originalUrl?.split("?")[0]?.match(PROFILE_PATH)?.[1];
        if (!username) return html;
        try {
          const response = await fetch(`${API_URL}/share/${encodeURIComponent(username)}/tags`, { signal: AbortSignal.timeout(2000) });
          if (!response.ok) return html;
          const tags = await response.text();
          return html.replace(/<title>[\s\S]*?<\/title>/i, "").replace(/<\/head>/i, `  ${tags}\n  </head>`);
        } catch {
          return html;
        }
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), shareTags()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
