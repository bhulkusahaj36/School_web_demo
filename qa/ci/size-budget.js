// Deterministic size guard for the single-file v1.2 demo.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const html = fs.readFileSync(path.resolve(__dirname, '../../index.html'));
for (const [name, bytes, max] of [
  ['raw', html.length, 950 * 1024],
  ['gzip-9', zlib.gzipSync(html, { level: 9 }).length, 260 * 1024],
]) {
  console.log(`${name}: ${bytes} / ${max} bytes (${bytes <= max ? 'PASS' : 'FAIL'})`);
  if (bytes > max) process.exitCode = 1;
}
