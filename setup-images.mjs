// Run this script with: node setup-images.mjs
import { copyFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const srcDir = 'C:\\Users\\MyBook Hype AMD\\.gemini\\antigravity\\brain\\85e6a7e9-794e-45fe-9110-11bbe6b859d1';
const dstDir = join(__dirname, 'public', 'uploads');

if (!existsSync(dstDir)) mkdirSync(dstDir, { recursive: true });

const files = {
  'nasi_goreng_1777256017164.png': 'nasi-goreng.png',
  'mie_goreng_1777256038047.png': 'mie-goreng.png',
  'ayam_bakar_1777256056670.png': 'ayam-bakar.png',
  'burger_classic_1777256078685.png': 'burger-classic.png',
  'kopi_latte_1777256125423.png': 'kopi-latte.png',
  'americano_coffee_1777256207321.png': 'americano.png',
  'es_teh_manis_1777256146648.png': 'es-teh-manis.png',
  'jus_jeruk_1777256166586.png': 'jus-jeruk.png',
  'french_fries_1777256237115.png': 'french-fries.png',
  'roti_bakar_1777256258450.png': 'roti-bakar.png',
  'pancake_stack_1777256307672.png': 'pancake.png',
  'brownies_chocolate_1777256327012.png': 'brownies.png',
};

let ok = 0;
for (const [src, dst] of Object.entries(files)) {
  const srcPath = join(srcDir, src);
  const dstPath = join(dstDir, dst);
  try {
    copyFileSync(srcPath, dstPath);
    console.log(`OK: ${dst}`);
    ok++;
  } catch (e) {
    console.log(`SKIP: ${src} - ${e.message}`);
  }
}
console.log(`\nCopied: ${ok}/12`);

// Update database via API
const menuImages = [
  { id: 1, image: '/uploads/nasi-goreng.png' },
  { id: 2, image: '/uploads/mie-goreng.png' },
  { id: 3, image: '/uploads/ayam-bakar.png' },
  { id: 4, image: '/uploads/burger-classic.png' },
  { id: 5, image: '/uploads/kopi-latte.png' },
  { id: 6, image: '/uploads/americano.png' },
  { id: 7, image: '/uploads/es-teh-manis.png' },
  { id: 8, image: '/uploads/jus-jeruk.png' },
  { id: 9, image: '/uploads/french-fries.png' },
  { id: 10, image: '/uploads/roti-bakar.png' },
  { id: 11, image: '/uploads/pancake.png' },
  { id: 12, image: '/uploads/brownies.png' },
];

try {
  const res = await fetch('http://localhost:3000/api/menu/batch-images', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updates: menuImages }),
  });
  const data = await res.json();
  console.log('Database update:', data);
} catch (e) {
  console.log('API error:', e.message);
}
