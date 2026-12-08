// Removes the soft glow around an AI cut-out by tightening its transparency.
// Usage: node cl/video/scripts/clean-cutout.mjs <in.png> <out.png> [low=110] [high=210]
// Pixels less solid than `low` become fully clear; more solid than `high` become fully solid.
import fs from 'node:fs';
import zlib from 'node:zlib';

const [inFile, outFile, lowArg, highArg] = process.argv.slice(2);
if (!inFile || !outFile) {
  console.error('Usage: node clean-cutout.mjs <in.png> <out.png> [low] [high]');
  process.exit(1);
}
const low = Number(lowArg ?? 110);
const high = Number(highArg ?? 210);

const b = fs.readFileSync(inFile);
let p = 8, w = 0, h = 0;
const idat = [];
while (p < b.length) {
  const len = b.readUInt32BE(p);
  const type = b.toString('ascii', p + 4, p + 8);
  const d = b.subarray(p + 8, p + 8 + len);
  if (type === 'IHDR') {
    w = d.readUInt32BE(0);
    h = d.readUInt32BE(4);
    if (d[8] !== 8 || d[9] !== 6 || d[12] !== 0) throw new Error('Needs an 8-bit RGBA, non-interlaced PNG');
  }
  if (type === 'IDAT') idat.push(d);
  p += 12 + len;
}
const raw = zlib.inflateSync(Buffer.concat(idat));
const bpp = 4, stride = w * bpp;
const px = Buffer.alloc(h * stride);
for (let y = 0; y < h; y++) {
  const ft = raw[y * (stride + 1)];
  const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
  for (let x = 0; x < stride; x++) {
    const a = x >= bpp ? px[y * stride + x - bpp] : 0;
    const up = y ? px[(y - 1) * stride + x] : 0;
    const c = y && x >= bpp ? px[(y - 1) * stride + x - bpp] : 0;
    let v = line[x];
    if (ft === 1) v += a;
    else if (ft === 2) v += up;
    else if (ft === 3) v += (a + up) >> 1;
    else if (ft === 4) {
      const pp = a + up - c, pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c);
      v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c;
    }
    px[y * stride + x] = v & 255;
  }
}

for (let i = 3; i < px.length; i += 4) {
  const al = px[i];
  px[i] = al <= low ? 0 : al >= high ? 255 : Math.round(((al - low) / (high - low)) * 255);
  if (px[i] === 0) px[i - 3] = px[i - 2] = px[i - 1] = 0;
}

const rows = Buffer.alloc(h * (stride + 1));
for (let y = 0; y < h; y++) px.copy(rows, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (buf) => {
  let c = 0xffffffff;
  for (const x of buf) c = crcTable[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, cr]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
ihdr[8] = 8; ihdr[9] = 6;
fs.writeFileSync(outFile, Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(rows, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]));
console.log(`Cleaned ${inFile} -> ${outFile} (${w}x${h}, clear below ${low}, solid above ${high})`);
