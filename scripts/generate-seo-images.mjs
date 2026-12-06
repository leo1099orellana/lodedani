// Genera recortes de una foto de pizza en 16:9, 4:3 y 1:1 para los datos
// estructurados (JSON-LD) que usa Google en los resultados de búsqueda.
// Uso: node scripts/generate-seo-images.mjs
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(root, 'public/assets/img/originals/napolitana.jpg');
const OUT_DIR = path.join(root, 'public/seo');

// Centro de la pizza dentro de la foto (proporción del ancho y del alto).
const FOCUS = { x: 0.51, y: 0.54 };

const CROPS = [
  { name: 'pizza-16x9.jpg', width: 1600, height: 900 },
  { name: 'pizza-4x3.jpg', width: 1200, height: 900 },
  { name: 'pizza-1x1.jpg', width: 1200, height: 1200 },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

const meta = await sharp(SOURCE).metadata();
await mkdir(OUT_DIR, { recursive: true });

for (const { name, width, height } of CROPS) {
  // Recorte más grande posible con la proporción buscada, centrado en FOCUS.
  const ratio = width / height;
  const cropW = Math.round(Math.min(meta.width, meta.height * ratio));
  const cropH = Math.round(cropW / ratio);
  const left = clamp(Math.round(meta.width * FOCUS.x - cropW / 2), 0, meta.width - cropW);
  const top = clamp(Math.round(meta.height * FOCUS.y - cropH / 2), 0, meta.height - cropH);

  await sharp(SOURCE)
    .rotate()
    .extract({ left, top, width: cropW, height: cropH })
    .resize(width, height)
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(path.join(OUT_DIR, name));

  console.log(`${name}: ${width}x${height} (recorte ${cropW}x${cropH} desde ${left},${top})`);
}
