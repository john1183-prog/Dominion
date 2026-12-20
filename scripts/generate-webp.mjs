import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// Preserve every source preview; write pixel-identical lossless WebP copies.
const sourceDir = 'assets/previews';
const outputDir = 'assets/webp';
await mkdir(outputDir, { recursive: true });
const files = (await readdir(sourceDir)).filter(file => /\.png$/i.test(file));

for (const file of files) {
  const input = path.join(sourceDir, file);
  const output = path.join(outputDir, file.replace(/\.png$/i, '.webp'));
  await sharp(input, { failOn: 'none' })
    .webp({ lossless: true, effort: 6 })
    .toFile(output);
  console.log('Created lossless preview: ' + output);
}
console.log('Generated ' + files.length + ' lossless WebP previews.');
