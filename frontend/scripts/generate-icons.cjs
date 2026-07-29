const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SVG_PATH = path.resolve(__dirname, '..', 'public/icons/icon.svg');
const OUT_DIR = path.resolve(__dirname, '..', 'public/icons');

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

async function main() {
  const svgBuffer = fs.readFileSync(SVG_PATH);

  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  for (const size of SIZES) {
    const outPath = path.join(OUT_DIR, `icon-${size}x${size}.png`);
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(outPath);
    console.log(`Generated ${outPath} (${size}x${size})`);
  }

  console.log('All icons generated successfully!');
}

main().catch(console.error);
