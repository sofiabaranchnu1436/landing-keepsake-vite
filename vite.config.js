import pug from '@vituum/vite-plugin-pug';
import { defineConfig } from 'vite';
import vituum from 'vituum';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/landing-keepsake-vite/' : '/',
  build: { assetsInlineLimit: 0 },
  plugins: [vituum(), pug({ root: './src' })],
}));
