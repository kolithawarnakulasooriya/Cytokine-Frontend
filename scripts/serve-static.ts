import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};
export async function createStaticHost(root = 'build', apiOrigin?: string, port = 0) {
  const base = resolve(root);
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
      if (!apiOrigin) {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            error: {
              code: 'SERVICE_UNAVAILABLE',
              message: 'Application service is not configured.',
              request_id: crypto.randomUUID(),
              retryable: true,
            },
          }),
        );
        return;
      }
      const target = new URL(req.url!, apiOrigin);
      const proxy = (target.protocol === 'https:' ? httpsRequest : httpRequest)(
        target,
        { method: req.method, headers: { ...req.headers, host: target.host } },
        (response) => {
          res.writeHead(response.statusCode ?? 502, response.headers);
          response.pipe(res);
        },
      );
      proxy.on('error', () => {
        if (!res.headersSent) res.writeHead(502);
        res.end();
      });
      req.pipe(proxy);
      res.on('close', () => proxy.destroy());
      return;
    }
    try {
      const pathname = decodeURIComponent(url.pathname);
      let file = resolve(base, `.${pathname}`);
      if (file !== base && !file.startsWith(base + '/')) {
        res.writeHead(404);
        res.end();
        return;
      }
      try {
        if (!(await stat(file)).isFile()) throw Error();
      } catch {
        if (pathname === '/' || pathname === '/auth' || /^\/c\/[^/]+$/.test(pathname))
          file = resolve(base, '200.html');
        else {
          res.writeHead(404, { 'Cache-Control': 'no-store' });
          res.end('Not found');
          return;
        }
      }
      res.setHeader('Content-Type', contentTypes[extname(file)] ?? 'application/octet-stream');
      res.setHeader(
        'Cache-Control',
        pathname.startsWith('/_app/immutable/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
      );
      res.end(await readFile(file));
    } catch {
      res.writeHead(400);
      res.end();
    }
  });
  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
  const address = server.address() as import('node:net').AddressInfo;
  return {
    origin: `http://127.0.0.1:${address.port}`,
    close: async () => {
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = await createStaticHost('build', process.env.CYTOKINE_BFF_ORIGIN, 4173);
  console.log(`Static preview: ${host.origin}`);
}
