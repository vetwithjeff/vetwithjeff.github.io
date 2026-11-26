// Usage: node scripts/make-crops.mjs <path-to-original-BOMBA-2.jpeg> [out=src/assets/bomba-tci.jpeg]
// Recorta so a bomba TCI (tela, teclado e seringa) da foto original de 1200x1600,
// sem o animal nem o ambu. Nunca amplia: o resultado tem o tamanho nativo do recorte.
import sharp from 'sharp';

const [src, out = 'src/assets/bomba-tci.jpeg'] = process.argv.slice(2);
if (!src) {
  console.error('Usage: node scripts/make-crops.mjs <bomba-2-original.jpeg> [out.jpeg]');
  process.exit(1);
}

// top 304 corta a barra azul do visor ("Falha AC") e o rotulo do farmaco; mantem Modo TCI, Ct, Cp/Ce e a seringa.
const CROP = { left: 420, top: 304, width: 780, height: 416 };

const meta = await sharp(src).metadata();
if (meta.width !== 1200 || meta.height !== 1600) {
  console.error(`Expected 1200x1600, got ${meta.width}x${meta.height}`);
  process.exit(1);
}
await sharp(src).extract(CROP).jpeg({ quality: 85 }).toFile(out);
console.log(`wrote ${out} (${CROP.width}x${CROP.height})`);
