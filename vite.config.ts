import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync, readdirSync } from 'fs';
import { build as esbuild } from 'esbuild';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-manifest-and-icons',
      closeBundle() {
        const distDir = resolve(__dirname, 'dist');
        if (!existsSync(distDir)) mkdirSync(distDir, { recursive: true });

        const iconsDir = resolve(distDir, 'icons');
        if (!existsSync(iconsDir)) mkdirSync(iconsDir, { recursive: true });

        const publicIconsDir = resolve(__dirname, 'public', 'icons');
        if (existsSync(publicIconsDir)) {
          const iconFiles = readdirSync(publicIconsDir);
          for (const file of iconFiles) {
            if (file.endsWith('.svg') || file.endsWith('.png')) {
              copyFileSync(resolve(publicIconsDir, file), resolve(iconsDir, file));
            }
          }
        }

        copyFileSync(
          resolve(__dirname, 'manifest.json'),
          resolve(distDir, 'manifest.json'),
        );

        const manifestPath = resolve(distDir, 'manifest.json');
        const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
        manifest.background.service_worker = 'service-worker.js';
        manifest.action.default_popup = 'popup/index.html';
        manifest.side_panel.default_path = 'side-panel/index.html';
        manifest.options_page = 'options/index.html';
        manifest.web_accessible_resources = [
          {
            resources: ['assets/*', 'chunks/*'],
            matches: ['<all_urls>'],
          },
        ];
        writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
      },
    },
    {
      name: 'build-content-script',
      closeBundle() {
        const distDir = resolve(__dirname, 'dist');
        const contentScriptSrc = resolve(__dirname, 'src/content/content-script.ts');
        const contentScriptDest = resolve(distDir, 'content-script.js');

        if (existsSync(contentScriptSrc)) {
          esbuild({
            entryPoints: [contentScriptSrc],
            outfile: contentScriptDest,
            bundle: true,
            format: 'esm',
            platform: 'browser',
            target: 'es2022',
            sourcemap: false,
            minify: true,
            external: ['chrome'],
          }).catch((err: Error) => console.error('Content script build failed:', err));
        }
      },
    },
    {
      name: 'build-service-worker',
      closeBundle() {
        const distDir = resolve(__dirname, 'dist');
        const swSrc = resolve(__dirname, 'src/background/service-worker.ts');
        const swDest = resolve(distDir, 'service-worker.js');

        if (existsSync(swSrc)) {
          esbuild({
            entryPoints: [swSrc],
            outfile: swDest,
            bundle: true,
            format: 'esm',
            platform: 'browser',
            target: 'es2022',
            sourcemap: false,
            minify: true,
            external: ['chrome'],
          }).catch((err: Error) => console.error('Service worker build failed:', err));
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@lib': resolve(__dirname, 'src/lib'),
      '@components': resolve(__dirname, 'src/components'),
      '@types': resolve(__dirname, 'src/types'),
      '@background': resolve(__dirname, 'src/background'),
      '@content': resolve(__dirname, 'src/content'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/index.html'),
        'side-panel': resolve(__dirname, 'src/side-panel/index.html'),
        options: resolve(__dirname, 'src/options/index.html'),
        'inspector-page': resolve(__dirname, 'src/pages/inspector/index.html'),
      },
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
    target: 'es2022',
    minify: 'esbuild',
  },
});
