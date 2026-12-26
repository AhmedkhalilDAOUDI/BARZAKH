// Local playtest server: node tools/serve.mjs [port]. Listens on this machine only.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), port = +process.argv[2] || 4173;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
createServer(async (q, r) => {
  try {
    const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), file = join(root, path.endsWith(sep) ? path + 'index.html' : path);
    if (!file.startsWith(root) || !TYPE[extname(file)] || path.includes(sep + '.')) throw 0;
    r.writeHead(200, { 'content-type': TYPE[extname(file)], 'cache-control': 'no-cache' }).end(await readFile(file));
  } catch { r.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`BARZAKH is at http://127.0.0.1:${port}/`));
