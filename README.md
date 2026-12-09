# Keepsake (landing-keepsake-vite)

Лендінг цифрової агенції Keepsake. Макет і дизайн-токени з лабораторної №7, а спосіб розробки новий: Pug + SCSS + Vite + PostCSS, оптимізовані зображення та автоматичний контроль якості коду.

**Демо:** https://sofiabaranchnu1436.github.io/landing-keepsake-vite/

## Вимоги та команди

Потрібні Node.js LTS (не нижче 20) і npm.

| Команда           | Що робить                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `npm install`     | встановлює залежності                                                                                |
| `npm run dev`     | dev-сервер Vite                                                                                      |
| `npm run build`   | збірка в `dist/` (HTML з Pug, CSS з SCSS + PostCSS)                                                  |
| `npm run preview` | локальний перегляд зібраного сайту                                                                   |
| `npm run format`  | Prettier форматує файли                                                                              |
| `npm run lint`    | `lint:styles` (Stylelint для SCSS) і `lint:format` (`prettier --check`)                              |
| `npm run images`  | `scripts/optimize-images.js`: з `images-src/` генерує AVIF і WebP (1x і 2x) та запасний JPEG (sharp) |
| `npm run size`    | друкує таблицю розмірів CSS і зображень (після `npm run build`)                                      |

## Структура проєкту

```
src/
├── assets/images/     # AVIF, WebP, JPEG у кількох розмірах
├── components/        # header.pug, footer.pug, sections/*.pug
├── data/              # дані масивами об'єктів: навігація, роботи, послуги, пости, соцмережі
├── includes/          # head, SVG-спрайт, after
├── layouts/main.pug   # базовий макет (block meta / title / styles / content / scripts)
├── mixins/            # +btn, +icon, +picture, +work-card, +service-icon
├── pages/index.pug    # сторінка: extends макета, append/prepend блоків
└── styles/
    ├── utils/     # змінні, map-и, функція rem(), міксини (mq, ...)
    ├── base/          # reset, типографіка, шрифти, helpers
    ├── layout/        # секції сторінки: header, hero, works, footer ...
    ├── components/    # один БЕМ-блок: один файл (btn, nav, work-card ...)
    └── main.scss      # єдина точка входу
```

Поза `src/`: `images-src/` містить оригінали зображень, `scripts/optimize-images.js` генерує з них AVIF, WebP і JPEG, а `scripts/size-report.mjs` друкує звіт про розміри.

### Архітектура Pug

- Макет `layouts/main.pug` задає блоки, сторінка успадковує його через `extends`.
- `append meta` додає Open Graph-теги, `prepend styles` додає preload шрифтів. Блоки макета при цьому не замінюються.
- Шапка, футер і секції підключаються через `include`.
- Повторюваний вміст (меню, фільтри, роботи, послуги, статистика, пости, соцмережі) лежить у `src/data/` масивами й виводиться через `each`. Розмітка однієї картки пишеться один раз у міксині.

### Архітектура SCSS

- Лише `@use` і `@forward`, без `@import`. Кожна папка має `_index.scss`, який реекспортує partials.
- Один БЕМ-блок має один файл. Елементи й модифікатори пишуться через `&__` і `&--`, вкладеність не глибша за 3 рівні.
- Дизайн-токени оголошені в `utils/` як змінні та map-и. Кольори генеруються в CSS custom properties через `@each`.
- Медіазапити пишуться через міксин `mq()` за підходом mobile first (лише `min-width`).

## Інструменти

| Інструмент                        | Для чого                                                                   |
| --------------------------------- | -------------------------------------------------------------------------- |
| Vite                              | dev-сервер і збірка                                                        |
| Pug (`@vituum/vite-plugin-pug`)   | шаблонізатор HTML                                                          |
| Sass                              | препроцесор CSS                                                            |
| PostCSS + Autoprefixer            | вендорні префікси за Browserslist                                          |
| sharp                             | конвертація зображень в AVIF, WebP, JPEG                                   |
| Prettier + `@prettier/plugin-pug` | єдиний стиль коду, зокрема `.pug`                                          |
| Stylelint (`standard-scss`)       | перевірка SCSS: БЕМ-імена, `max-nesting-depth: 3`, без `id` і `!important` |
| husky + lint-staged               | pre-commit хук: перевіряє й виправляє лише змінені файли                   |
| GitHub Actions                    | збірка та публікація на GitHub Pages                                       |

`vite`, `sass`, `@vituum/vite-plugin-pug`, `autoprefixer`, лінтери й sharp лежать у `devDependencies`: вони потрібні лише для збирання, а на GitHub Pages потрапляє готова папка `dist/`.

## Цільові браузери (Browserslist)

Останні 2 версії Chrome, Firefox, Edge і Safari (з урахуванням iOS Safari). Станом на 9 грудня 2026: Chrome 157-158, Edge 157-158, Firefox 160-161, Safari 27.1-27.2, iOS Safari 27.1-27.2. Фактичний список: `npx browserslist`. Які властивості префіксуватиме Autoprefixer: `npx autoprefixer --info`.

## Розміри CSS і зображень

Таблиці створює `npm run size` після `npm run build`.

### CSS

| Версія                                    | Розмір  | Gzip   |
| ----------------------------------------- | ------- | ------ |
| Без оптимізації (sass, expanded)          | 25.9 KB | 4.1 KB |
| Після збірки (Autoprefixer + мініфікація) | 20.2 KB | 3.8 KB |

Мініфікацію CSS виконує esbuild (Vite робить це сам, окремий cssnano не потрібен), а вендорні префікси додає Autoprefixer. Розмір без стиснення зменшився приблизно на 22%.

### Зображення

Оригінали (`images-src`): 13 файлів, 214.0 KB.

| Щільність | Формат | Файлів | Розмір  | Відносно JPEG |
| --------- | ------ | ------ | ------- | ------------- |
| 1x        | JPG    | 13     | 22.8 KB | база          |
| 1x        | WEBP   | 13     | 12.2 KB | −46%          |
| 1x        | AVIF   | 13     | 11.1 KB | −51%          |
| 2x        | WEBP   | 13     | 26.0 KB | —             |
| 2x        | AVIF   | 13     | 18.7 KB | —             |

- Оригінали стиснуті приблизно в 9 разів: з 214.0 KB до 22.8 KB у JPEG.
- На щільності 1x WebP і AVIF легші за JPEG приблизно вдвічі. Для 2x JPEG не генерується, тому порівняння немає, але AVIF і там легший за WebP (18.7 KB проти 26.0 KB).
- У `<picture>` джерело AVIF стоїть перед WebP: браузер бере перше підтримуване джерело, а AVIF найлегший. JPEG лишається запасним варіантом у `<img>`.
- Браузер завантажує лише одну щільність і один формат. Для кожного зображення є `width` і `height` (без зсуву макета), а картки нижче першого екрана мають `loading="lazy"`.

## Якість коду

- `npm run lint` має завершуватися без помилок.
- Pre-commit хук блокує коміт із помилкою Stylelint, наприклад з класом `.Card_Title` або порожнім блоком.
- Повідомлення комітів: Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`).

## Валідація HTML

Згенерований `dist/index.html` перевірено в [W3C Markup Validator](https://validator.w3.org/#validate_by_input): один `h1`, ієрархія заголовків `h1 → h2 → h3`, семантичні теги `header`, `nav`, `main`, `section`, `footer`.

## Публікація

Сайт збирає GitHub Actions і публікує на GitHub Pages. У `vite.config.js` задано `base: '/landing-keepsake-vite/'`, інакше стилі та зображення не завантажаться зі шляху репозиторію.
