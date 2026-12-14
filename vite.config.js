import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

// If Bolt's preview launches Vite, this config makes Vite behave exactly like
// server.mjs: a static file server with zero transformation. The disk-serving
// middleware runs before Vite's transform pipeline and answers every request
// for an existing file, so nothing is ever processed or modified.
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

function serveFromDisk(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.statusCode = 400;
    res.end();
    return;
  }

  const normalized = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(projectRoot, normalized);
  const withinRoot = normalized !== '\\' && filePath.startsWith(projectRoot + path.sep);
  const exists = withinRoot && fs.existsSync(filePath) && fs.statSync(filePath).isFile();

  if (!exists) {
    const acceptsHtml = String(req.headers?.accept ?? '').includes('text/html');
    if (pathname !== '/' && !acceptsHtml) {
      next();
      return;
    }
  }

  const finalPath = exists ? filePath : path.join(projectRoot, 'index.html');
  if (!fs.existsSync(finalPath)) {
    next();
    return;
  }

  res.setHeader('Content-Type', mimeTypes[path.extname(finalPath).toLowerCase()] ?? 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-cache');
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(finalPath).pipe(res);
}

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
  plugins: [
    {
      name: 'static-disk-server',
      apply: 'serve',
      transform() {
        return null;
      },
      configureServer(server) {
        server.middlewares.use(serveFromDisk);
      },
      configurePreviewServer(server) {
        server.middlewares.use(serveFromDisk);
      },
    },
  ],
});
