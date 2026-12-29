import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import type { Plugin } from 'vite';

// In de single-file build verwijzen we niet naar losse bestanden: iconen worden inline.
function inlineIconen(): Plugin {
  return {
    name: 'inline-iconen',
    transformIndexHtml(html) {
      const svg = readFileSync('public/icon.svg', 'utf8');
      const png = readFileSync('public/apple-touch-icon.png').toString('base64');
      return html
        .replace(/\s*<link rel="manifest"[^>]*>/, '')
        .replace('href="./icon.svg"', `href="data:image/svg+xml,${encodeURIComponent(svg)}"`)
        .replace('href="./apple-touch-icon.png"', `href="data:image/png;base64,${png}"`);
    },
  };
}

// Zet de namen van alle gebouwde bestanden in sw.js, voor offline gebruik vanaf het eerste bezoek.
function vulServiceWorker(): Plugin {
  return {
    name: 'vul-service-worker',
    apply: 'build',
    closeBundle() {
      const lijst = readdirSync('dist/assets').sort().map((f) => `'./assets/${f}'`).join(', ');
      const sw = readFileSync('dist/sw.js', 'utf8');
      if (!sw.includes('/*ASSETS*/')) throw new Error('ASSETS-plek ontbreekt in sw.js');
      writeFileSync('dist/sw.js', sw.replace('/*ASSETS*/', lijst));
    },
  };
}

// `npm run build`        -> dist/        (PWA met service worker, voor eigen hosting)
// `npm run build:single` -> dist-single/ (alles in één index.html)
export default defineConfig(({ mode }) => ({
  plugins: mode === 'single' ? [react(), inlineIconen(), viteSingleFile()] : [react(), vulServiceWorker()],
  base: './',
  define: { __SINGLE__: JSON.stringify(mode === 'single') },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    copyPublicDir: mode !== 'single',
    emptyOutDir: true,
  },
}));
