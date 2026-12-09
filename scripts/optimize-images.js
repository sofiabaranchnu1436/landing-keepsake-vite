import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const out = 'src/assets/images';
await mkdir(out, { recursive: true });
for (const file of await readdir('images-src')) {
  if (!file.endsWith('.jpg')) continue;
  const src = path.join('images-src', file);
  const { width } = await sharp(src).metadata();
  const name = path.parse(file).name;
  for (const [suffix, w] of [
    ['1x', Math.round(width / 2)],
    ['2x', width],
  ]) {
    for (const format of ['avif', 'webp', 'jpeg']) {
      const ext = format === 'jpeg' ? 'jpg' : format;
      await sharp(src)
        .resize(w)
        .toFormat(format)
        .toFile(`${out}/${name}-${suffix}.${ext}`);
    }
  }
}
