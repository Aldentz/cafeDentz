const fs = require('fs');
const path = require('path');

const srcDir = 'C:\\Users\\MyBook Hype AMD\\.gemini\\antigravity\\brain\\85e6a7e9-794e-45fe-9110-11bbe6b859d1';
const dstDir = path.join(__dirname, 'public', 'uploads');

if (!fs.existsSync(dstDir)) fs.mkdirSync(dstDir, { recursive: true });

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

let ok = 0, skip = 0;
for (const [src, dst] of Object.entries(files)) {
  const srcPath = path.join(srcDir, src);
  const dstPath = path.join(dstDir, dst);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, dstPath);
    console.log(`OK: ${dst}`);
    ok++;
  } else {
    console.log(`SKIP: ${src}`);
    skip++;
  }
}
console.log(`\nDone: ${ok} copied, ${skip} skipped`);

// Now update database via API
const menuImages = {
  1: '/uploads/nasi-goreng.png',
  2: '/uploads/mie-goreng.png',
  3: '/uploads/ayam-bakar.png',
  4: '/uploads/burger-classic.png',
  5: '/uploads/kopi-latte.png',
  6: '/uploads/americano.png',
  7: '/uploads/es-teh-manis.png',
  8: '/uploads/jus-jeruk.png',
  9: '/uploads/french-fries.png',
  10: '/uploads/roti-bakar.png',
  11: '/uploads/pancake.png',
  12: '/uploads/brownies.png',
};

async function updateMenuImages() {
  for (const [id, image] of Object.entries(menuImages)) {
    try {
      const res = await fetch(`http://localhost:3000/api/menu/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });
      const data = await res.json();
      console.log(`Menu ${id}: ${res.ok ? 'updated' : data.error}`);
    } catch (e) {
      console.log(`Menu ${id}: ERROR - ${e.message}`);
    }
  }
  console.log('\nAll menu images updated!');
}

updateMenuImages();
