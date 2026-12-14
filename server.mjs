import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

// The project root holds the app's final production build output. The
// request handler serves those files byte-for-byte from disk with no
// build step in between, so the app runs exactly as it was built.
export function createRequestHandler(projectRoot) {
  return function handleRequest(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.end();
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
    const withinRoot = normalized !== '\\' && path.join(projectRoot, normalized).startsWith(projectRoot + path.sep);

    let filePath = withinRoot ? path.join(projectRoot, normalized) : null;
    let isFile = filePath !== null && fs.existsSync(filePath) && fs.statSync(filePath).isFile();

    if (!isFile) {
      const acceptsHtml = String(req.headers?.accept ?? '').includes('text/html');
      if (pathname === '/' || acceptsHtml) {
        filePath = path.join(projectRoot, 'index.html');
        isFile = fs.existsSync(filePath);
      }
    }

    if (!isFile) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    res.setHeader('Content-Type', mimeTypes[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-cache');
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  };
}

function main() {
  const projectRoot = path.dirname(fileURLToPath(import.meta.url));
  const port = Number(process.env.PORT ?? 5173);
  const server = http.createServer(createRequestHandler(projectRoot));
  server.listen(port, '0.0.0.0', () => {
    console.log(`  Local:   http://localhost:${port}/`);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
