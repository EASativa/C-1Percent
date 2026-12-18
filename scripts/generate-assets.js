const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
function png(size, bg, fg, box) {
  const row = 1 + size * 3;
  const raw = Buffer.alloc(row * size);
  const lo = Math.floor(size * (0.5 - box / 2)), hi = Math.floor(size * (0.5 + box / 2));
  for (let y = 0; y < size; y++) {
    raw[y * row] = 0;
    for (let x = 0; x < size; x++) {
      const inside = x >= lo && x < hi && y >= lo && y < hi;
      const [r, g, b] = inside ? fg : bg;
      raw.set([r, g, b], y * row + 1 + x * 3);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const dir = path.join(__dirname, '..', 'assets');
fs.mkdirSync(dir, { recursive: true });
const BG = [14, 14, 16], LIME = [198, 241, 53];
const files = {
  'icon.png': png(1024, BG, LIME, 0.4),
  'adaptive-icon.png': png(1024, BG, LIME, 0.3),
  'splash.png': png(1024, BG, LIME, 0.25),
};
for (const [name, buf] of Object.entries(files)) {
  const p = path.join(dir, name);
  if (!fs.existsSync(p)) { fs.writeFileSync(p, buf); console.log('Creado', name); }
}
