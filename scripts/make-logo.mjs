// Usage: node scripts/make-logo.mjs <path-to-LOGO.jpeg> [output=public/logo.png]
// Makes only the OUTER white background transparent (flood fill from the borders),
// with a soft, de-haloed edge. White inside the blob (paw, lettering) stays opaque.
import sharp from 'sharp';

const [src, out = 'public/logo.png'] = process.argv.slice(2);
if (!src) {
  console.error('Usage: node scripts/make-logo.mjs <LOGO.jpeg> [out.png]');
  process.exit(1);
}

const BG_THRESHOLD = 170; // luminance above this is "background" for the flood fill
const EDGE_RING = 3; // px around the background where the soft edge is computed
const LO = 30; // luminance <= LO -> fully opaque
const HI = 235; // luminance >= HI -> fully transparent

const { data, info } = await sharp(src).greyscale().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const rgbSrc = await sharp(src).removeAlpha().raw().toBuffer();

// 1. flood fill from every border pixel
const bg = new Uint8Array(w * h);
const stack = [];
const push = (x, y) => {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const i = y * w + x;
  if (bg[i] || data[i] <= BG_THRESHOLD) return;
  bg[i] = 1;
  stack.push(i);
};
for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
while (stack.length) {
  const i = stack.pop();
  const x = i % w, y = (i / w) | 0;
  push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
}

// 2. dilate the background mask to cover the antialiased edge ring
let ring = bg;
for (let k = 0; k < EDGE_RING; k++) {
  const next = Uint8Array.from(ring);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!ring[i] && (ring[i - 1] || ring[i + 1] || ring[i - w] || ring[i + w])) next[i] = 1;
    }
  ring = next;
}

// 3. build RGBA: ring pixels get a soft alpha from luminance and black colour (no white halo)
const rgba = Buffer.alloc(w * h * 4);
for (let i = 0; i < w * h; i++) {
  const L = data[i];
  let a = 255, r = rgbSrc[i * 3], g = rgbSrc[i * 3 + 1], b = rgbSrc[i * 3 + 2];
  if (ring[i]) {
    a = Math.round(255 * Math.min(1, Math.max(0, (HI - L) / (HI - LO))));
    r = g = b = 0;
  }
  rgba.set([r, g, b, a], i * 4);
}
await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).png().toFile(out);
console.log(`wrote ${out} (${w}x${h})`);
// The site imports the logo through astro:assets, so keep that copy in sync.
const { copyFile } = await import('node:fs/promises');
if (out === 'public/logo.png') {
  await copyFile(out, 'src/assets/logo.png');
  console.log('copied to src/assets/logo.png');
}
