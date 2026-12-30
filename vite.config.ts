import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Vite configuration.
 *
 * Deliberately small: React support plus the `@` → `src` alias. Everything
 * else (port, host, base path, build output, dependencies) is left to Vite's
 * defaults or to environment variables / CLI flags, so there is nothing
 * project-specific to maintain here.
 *
 *   PORT=5173 pnpm dev        # custom port
 *   pnpm build --base=/app/    # custom base path
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    host: true,
    port: Number(process.env.PORT ?? 8443),
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: Number(process.env.PORT ?? 8443),
    allowedHosts: true,
  },
});
