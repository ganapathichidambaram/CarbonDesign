import zlib from "node:zlib";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

/**
 * Gzip every compressible response on the dev server.
 *
 * Vite's dev server serves transformed modules uncompressed, so a dev
 * preview downloads ~3x more bytes than the same page in production.
 * This middleware patches `res.write`/`res.end` lazily: once the first
 * chunk is about to be written and the response turns out to be
 * compressible text (JS/CSS/HTML/JSON/SVG, >= 1KB), the body is streamed
 * through zlib with `Content-Encoding: gzip`. Binary responses (fonts,
 * images), SSE, 304 and HEAD requests pass through untouched.
 */
function gzipDevResponses(): Plugin {
  return {
    name: "gzip-dev-responses",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Client must advertise gzip support (every browser does).
        if (!/\bgzip\b/i.test(String(req.headers["accept-encoding"] ?? ""))) return next();

        const originalWrite = res.write.bind(res) as typeof res.write;
        const originalEnd = res.end.bind(res) as typeof res.end;
        let decided = false; // true once the first chunk has been inspected
        let gz: zlib.Gzip | null = null; // non-null while the body is being compressed
        let finished = false;

        const compressible = () => {
          if (res.getHeader("content-encoding") || res.statusCode === 304 || req.method === "HEAD")
            return false;
          const type = String(res.getHeader("content-type") ?? "");
          if (
            !/^(text\/|application\/(javascript|json|xml|svg|manifest\+json|graphql))/i.test(type)
          )
            return false;
          if (/event-stream/i.test(type)) return false; // never buffer SSE
          const length = Number(res.getHeader("content-length") ?? Infinity);
          return length >= 1024; // not worth it below 1KB
        };

        const start = () => {
          gz = zlib.createGzip();
          res.setHeader("content-encoding", "gzip");
          res.removeHeader("content-length");
          const vary = [res.getHeader("vary"), "Accept-Encoding"].filter(Boolean).join(", ");
          res.setHeader("vary", vary);
          gz.on("data", (chunk: Buffer) => originalWrite(chunk));
          gz.on("end", () => {
            if (!finished) {
              finished = true;
              originalEnd();
            }
          });
        };

        const toBody = (chunk: unknown, enc: unknown) =>
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(String(chunk), (asString(enc) ?? "utf8") as BufferEncoding);
        const asString = (enc: unknown) => (typeof enc === "string" ? enc : undefined);

        // Overloads keep the Node.js signatures; the gzip path routes
        // chunks through zlib and flushes on end().
        res.write = ((chunk?: unknown, enc?: unknown, cb?: unknown) => {
          if (chunk == null) return true;
          if (!decided) {
            decided = true;
            if (compressible()) start();
          }
          if (gz) {
            gz.write(toBody(chunk, enc));
            return false;
          }
          return originalWrite(chunk as never, enc as never, cb as never);
        }) as typeof res.write;

        res.end = ((chunk?: unknown, enc?: unknown, cb?: unknown) => {
          if (!decided) {
            decided = true;
            if (chunk != null && compressible()) start();
          }
          if (gz) {
            if (chunk != null) gz.write(toBody(chunk, enc));
            gz.end(() => {
              if (typeof cb === "function") (cb as () => void)();
            });
            return res as never;
          }
          finished = true;
          return originalEnd(chunk as never, enc as never, cb as never);
        }) as typeof res.end;

        next();
      });
    },
  };
}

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
  plugins: [react(), gzipDevResponses()],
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
