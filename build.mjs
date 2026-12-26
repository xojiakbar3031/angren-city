import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
await build({ entryPoints: ['src/main.js', 'src/style.css'], outdir: 'dist', bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'eof', loader: { '.woff2': 'dataurl' } });
copyFileSync('src/index.html', 'dist/index.html');
copyFileSync('media/hero.jpg', 'dist/share.jpg');
