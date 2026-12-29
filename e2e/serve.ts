import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.webmanifest': 'application/manifest+json', '.json': 'application/json',
}
/** Kleiner Dateiserver je Test; use() stellt auf eine andere gebaute Fassung um. */
export async function serve(name: string) {
  let dir = `dist-e2e/${name}`
  const server = createServer((req, res) => {
    const path = normalize(new URL(req.url!, 'http://x').pathname)
    const file = join(dir, path.endsWith('/') ? `${path}index.html` : path)
    if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
    createReadStream(file).pipe(res)
  })
  await new Promise<void>(ok => server.listen(0, '127.0.0.1', ok))
  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}/`,
    use: (n: string) => { dir = `dist-e2e/${n}` },
    close: () => new Promise<void>(ok => { server.closeAllConnections(); server.close(() => ok()) }),
  }
}
