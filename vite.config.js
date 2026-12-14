import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm',
  '.gz': 'application/gzip',
  '.json': 'application/json',
  '.ttf': 'font/ttf',
  '.pfb': 'application/octet-stream',
  '.bcmap': 'application/octet-stream',
  '.icc': 'application/vnd.iccprofile',
};

// The static files in this project root are the final production build output
// of the app (built upstream with OpenAI Codex). Their module code must reach
// the browser byte-for-byte, so this middleware serves every existing file
// directly from disk BEFORE Vite's transform pipeline can touch it. Requests
// without a matching file (e.g. "/") fall through to Vite, which serves
// index.html.
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
  plugins: [
    {
      name: 'serve-prebuilt-as-is',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            next();
            return;
          }
          const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
          const normalized = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
          const filePath = path.join(projectRoot, normalized);
          if (
            normalized === '/' ||
            normalized === '\\' ||
            !filePath.startsWith(projectRoot + path.sep) ||
            !fs.existsSync(filePath) ||
            !fs.statSync(filePath).isFile()
          ) {
            next();
            return;
          }
          res.setHeader('Content-Type', mimeTypes[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-cache');
          if (req.method === 'HEAD') {
            res.end();
            return;
          }
          fs.createReadStream(filePath).pipe(res);
        });
      },
    },
  ],
});
