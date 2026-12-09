# Keepsake (Vite + Pug + SCSS)

Демо: https://sofiabaranchnu1436.github.io/landing-keepsake-vite/

Потрібен Node.js 22.

Команди: `npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm run format`, `npm run lint`, `npm run images`.

- `src/layouts`, `components`, `includes`, `mixins`, `pages` — Pug
- `src/styles` — `utils`, `base`, `layout`, `components` (`@use` / `@forward`)
- `images-src` → `npm run images` → AVIF, WebP, JPEG у двох ширинах

Інструменти: Vite, Pug, Sass, Autoprefixer, sharp, Prettier, Stylelint, husky, lint-staged.

Browserslist: див. `.browserslistrc` або `package.json`.
