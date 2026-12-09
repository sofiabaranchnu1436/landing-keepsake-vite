// Звіт про розміри CSS та зображень для README.
// Запуск: npm run build && npm run size
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { gzipSync } from 'node:zlib';
import * as sass from 'sass';

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const gz = (buf) => gzipSync(buf).length;

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

// --- CSS ---
// «До»: SCSS, скомпільований без PostCSS і мініфікації.
// «Після»: фінальний файл у dist/ (Autoprefixer + мініфікація esbuild).
const before = Buffer.from(
  sass.compile('src/styles/main.scss', { style: 'expanded' }).css,
);
const cssFiles = walk('dist').filter((f) => extname(f) === '.css');
const after = Buffer.concat(cssFiles.map((f) => readFileSync(f)));

console.log('### CSS\n');
console.log('| Версія | Розмір | Gzip |');
console.log('| --- | --- | --- |');
console.log(
  `| Без оптимізації (sass, expanded) | ${kb(before.length)} | ${kb(gz(before))} |`,
);
console.log(
  `| Після збірки (Autoprefixer + мініфікація) | ${kb(after.length)} | ${kb(gz(after))} |`,
);

// --- Зображення ---
// Порівнюємо формати при однаковій щільності (1x, 2x в імені файлу),
// а «до оптимізації» беремо оригінали з images-src.
const RASTER = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
const normalize = (ext) => ext.replace('.', '').replace('jpeg', 'jpg');
const percent = (value, base) => {
  const diff = Math.round((value / base - 1) * 100);
  return `${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)}%`;
};

const originals = walk('images-src').filter((f) =>
  RASTER.includes(extname(f).toLowerCase()),
);
const originalsBytes = originals.reduce((sum, f) => sum + statSync(f).size, 0);

const groups = {}; // щільність -> формат -> { count, bytes }
for (const file of walk('dist').filter((f) =>
  RASTER.includes(extname(f).toLowerCase()),
)) {
  const format = normalize(extname(file).toLowerCase());
  const stem = basename(file, extname(file));
  const width = stem.match(/-(\dx)-/)?.[1] ?? 'інша';
  groups[width] ??= {};
  groups[width][format] ??= { count: 0, bytes: 0 };
  groups[width][format].count += 1;
  groups[width][format].bytes += statSync(file).size;
}

console.log('\n### Зображення\n');
if (originals.length) {
  console.log(
    `Оригінали (images-src): ${originals.length} файлів, ${kb(originalsBytes)}.\n`,
  );
}
console.log('| Щільність | Формат | Файлів | Розмір | Відносно JPEG |');
console.log('| --- | --- | --- | --- | --- |');
for (const width of Object.keys(groups).sort()) {
  const base = groups[width].jpg?.bytes;
  for (const format of ['jpg', 'webp', 'avif']) {
    const item = groups[width][format];
    if (!item) continue;
    const rel =
      format === 'jpg' ? 'база' : base ? percent(item.bytes, base) : '—';
    console.log(
      `| ${width} | ${format.toUpperCase()} | ${item.count} | ${kb(item.bytes)} | ${rel} |`,
    );
  }
}
