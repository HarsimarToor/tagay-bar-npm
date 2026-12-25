/* The local preview behind "npm run dev". It needs only Node, so there is nothing to install.
   It serves this folder on your own computer, and reloads the page when you save a file. */
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.md': 'text/plain' };
const RELOAD = '<script>new EventSource("/__reload").onmessage = () => location.reload()</script>';
const open = new Set(); let port = Number(process.env.PORT) || 3000, timer;

const server = http.createServer((req, res) => {
  let name; try { name = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  if (name === '/__reload') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' }); res.write('\n'); open.add(res); return req.on('close', () => open.delete(res)); }
  const file = path.join(__dirname, name.endsWith('/') ? name + 'index.html' : name);
  if (!file.startsWith(__dirname + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found: ' + name); }
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type + (/text|json/.test(type) ? '; charset=utf-8' : ''), 'Cache-Control': 'no-store' });
    res.end(type === 'text/html' ? data.toString().replace('</body>', RELOAD + '</body>') : data);
  });
});
server.on('error', error => { if (error.code !== 'EADDRINUSE') throw error; port++; server.listen(port, '127.0.0.1'); });   // port taken: try the next one
server.on('listening', () => {
  const url = `http://localhost:${port}`; console.log(`\n  Tagay is running at ${url}\n  Press Ctrl + C to stop.\n`);
  if (!process.env.NO_OPEN) exec({ win32: `start "" "${url}"`, darwin: `open "${url}"` }[process.platform] || `xdg-open "${url}"`, () => {});
});
server.listen(port, '127.0.0.1');
fs.watch(__dirname, { recursive: true }, (_, name) => { if (name && /node_modules|\.git/.test(name)) return; clearTimeout(timer); timer = setTimeout(() => open.forEach(res => res.write('data: 1\n\n')), 120); });
