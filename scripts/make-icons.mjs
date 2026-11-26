// Usage: node scripts/make-icons.mjs [src=public/logo.png]
// Gera public/favicon-32.png (32 px, transparente) e public/apple-touch-icon.png
// (180 px, fundo branco porque o iOS pinta transparencia de preto).
import sharp from 'sharp';

const src = process.argv[2] ?? 'public/logo.png';

await sharp(src).resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile('public/favicon-32.png');

await sharp(src)
  .resize(150, 150, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
  .extend({ top: 15, bottom: 15, left: 15, right: 15, background: { r: 255, g: 255, b: 255, alpha: 0 } })
  .flatten({ background: '#ffffff' })
  .png()
  .toFile('public/apple-touch-icon.png');

console.log('wrote public/favicon-32.png and public/apple-touch-icon.png');
